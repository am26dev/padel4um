# Como executar a migração

1. Abre o Supabase Dashboard: https://supabase.com/dashboard/project/jvmvixconssfrmturtkn
2. Vai a **SQL Editor**
3. Abre o ficheiro `supabase/migrations/001_create_product_table.sql`
4. Copia o conteúdo para o SQL Editor
5. Clica **Run**

Depois disto, faz `POST /api/admin/sync` (botão "Sincronizar com Vendus" no admin) para puxar os produtos do Vendus para a tabela `product`.
