import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://vjbkowznwaafovtwyczm.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZqYmtvd3pud2FhZm92dHd5Y3ptIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MTY0NTgsImV4cCI6MjExMjE5MjQ1OH0.dWtauU4AWKfbKcH1ZHXvtju-pBzkZnpIJzg61XVB-4A";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);