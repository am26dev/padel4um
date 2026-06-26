"use client";

import { useState } from "react";
import { useStaff, useCreateStaff, useDeactivateStaff } from "@/lib/domain/admin/staff/hooks";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export function AdminStaff() {
  const { data, isLoading } = useStaff();
  const create = useCreateStaff();
  const deactivate = useDeactivateStaff();

  const [showCreate, setShowCreate] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"vendedor" | "admin">("vendedor");

  const staff = data?.staff ?? [];

  function resetForm() { setEmail(""); setPassword(""); setName(""); setRole("vendedor"); }

  async function handleCreate() {
    if (!email || !password || !name) return;
    create.mutate({ email, password, name, role }, {
      onSuccess: (d) => { if (d.ok) { setShowCreate(false); resetForm(); } },
    });
  }

  return (
    <>
      <div className="admin-cms-topbar">
        <h1>Utilizadores</h1>
        <Button onClick={() => setShowCreate(true)}>+ Novo Utilizador</Button>
      </div>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo Utilizador</DialogTitle>
            <DialogDescription>Criar uma conta de acesso ao painel.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2"><Label>Nome *</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome completo" /></div>
            <div className="space-y-2 col-span-2"><Label>Email *</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@exemplo.com" /></div>
            <div className="space-y-2"><Label>Password *</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /></div>
            <div className="space-y-2">
              <Label>Papel</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                value={role}
                onChange={(e) => setRole(e.target.value as "admin" | "vendedor")}
              >
                <option value="vendedor">Vendedor</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
          </div>
          {create.isError && <p className="text-sm text-destructive">{(create.error as Error)?.message}</p>}
          <Button onClick={handleCreate} disabled={create.isPending}>
            {create.isPending ? "A criar…" : "Criar Utilizador"}
          </Button>
        </DialogContent>
      </Dialog>

      <Card>
        <CardContent className="pt-4">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">A carregar…</p>
          ) : staff.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum utilizador ainda.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow><TableHead>Nome</TableHead><TableHead>Email</TableHead><TableHead>Papel</TableHead><TableHead>Estado</TableHead><TableHead>Criado em</TableHead><TableHead></TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((s) => (
                  <TableRow key={s.user_id}>
                    <TableCell>{s.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{s.email}</TableCell>
                    <TableCell><Badge variant="outline">{s.role}</Badge></TableCell>
                    <TableCell><Badge variant={s.active ? "default" : "destructive"}>{s.active ? "Ativo" : "Inativo"}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{new Date(s.created_at).toLocaleDateString("pt-PT")}</TableCell>
                    <TableCell>
                      {s.active ? (
                        <Button variant="destructive" size="sm" onClick={() => deactivate.mutate(s.user_id)} disabled={deactivate.isPending}>
                          Desativar
                        </Button>
                      ) : (
                        <span className="text-sm text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}
