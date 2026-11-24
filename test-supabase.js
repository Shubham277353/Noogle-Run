import { supabase } from "./lib/supabase.js";

async function testConnection() {
  const { data, error } = await supabase
    .storage
    .from("noogle-files")
    .list();

  if (error) {
    console.error("Connection failed:", error.message);
    return;
  }

  console.log("Supabase connected successfully!");
  console.log(data);
}

testConnection();