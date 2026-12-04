
import { useCallback, useEffect, useRef, useState } from "react";
import { products as initialProducts } from "../data/products";
import { supabase } from "../lib/supabaseClient";

const STORAGE_KEY = "tareldotin_products_v1";

function getLocalProducts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (error) {
    console.error("Local products error:", error);
  }

  return initialProducts;
}

function saveLocally(products) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function toDatabaseProduct(product) {
  return {
    id: Number(product.id),
    name: product.name,
    category: product.category,
    price: Number(product.price),
    description: product.description || "",
    sizes: product.sizes || [],
    colors: product.colors || [],
    image: product.image || "",
    featured: !!product.featured,
    trending: !!product.trending,
  };
}

export default function useProducts() {
  const [products, setProductsState] = useState(getLocalProducts);
  const productsRef = useRef(products);

  const updateProducts = useCallback(async (nextValue) => {
    const previous = productsRef.current;

    const nextProducts =
      typeof nextValue === "function"
        ? nextValue(previous)
        : nextValue;

    productsRef.current = nextProducts;
    setProductsState(nextProducts);
    saveLocally(nextProducts);

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      // Only logged-in admins can change cloud products.
      if (!sessionData.session) return;

      const oldIds = previous.map((p) => Number(p.id));
      const newIds = nextProducts.map((p) => Number(p.id));

      const removedIds = oldIds.filter(
        (id) => !newIds.includes(id)
      );

      // Save new and updated products.
      if (nextProducts.length > 0) {
        const rows = nextProducts.map(toDatabaseProduct);

        const { error } = await supabase
          .from("products")
          .upsert(rows, { onConflict: "id" });

        if (error) throw error;
      }

      // Delete products removed from Admin Dashboard.
      for (const id of removedIds) {
        const { error } = await supabase
          .from("products")
          .delete()
          .eq("id", id);

        if (error) throw error;
      }

      console.log("Products synced with Supabase!");
    } catch (error) {
  console.error("Supabase product save failed:", error);
  throw error;
}
  }, []);

  useEffect(() => {
    let active = true;

    async function loadProducts(session) {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        if (!active) return;

        if (data && data.length > 0) {
          productsRef.current = data;
          setProductsState(data);
          saveLocally(data);
          return;
        }

        // If the cloud table is empty, preserve old products.
        const localProducts = getLocalProducts();

        productsRef.current = localProducts;
        setProductsState(localProducts);

        // Migrate old products only after admin login.
        if (session && localProducts.length > 0) {
          const rows = localProducts.map(toDatabaseProduct);

          const { error: migrationError } = await supabase
            .from("products")
            .upsert(rows, { onConflict: "id" });

          if (migrationError) throw migrationError;

          console.log("Old products migrated to Supabase!");
        }
      } catch (error) {
        console.error("Could not load Supabase products:", error);
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      if (active) loadProducts(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        loadProducts(session);
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return [products, updateProducts];
}
