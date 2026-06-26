"use client";

import { useState } from "react";
import { useReservations, useCreateReservation, useUpdateReservation, useDeleteReservation } from "@/lib/domain/admin/reservations/hooks";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const ESTADO_LABEL: Record<string, string> = { pending: "Pendente", confirmed: "Confirmada", cancelled: "Cancelada" };
const ESTADO_VARIANT: Record<string, "secondary" | "default" | "destructive"> = { pending: "secondary", confirmed: "default", cancelled: "destructive" };

export function AdminReservas() {
  const [estadoFilter, setEstadoFilter] = useState("");
  const { data: resData, isLoading } = useReservations(estadoFilter ? { estado: estadoFilter } : undefined);
  const create = useCreateReservation();
  const update = useUpdateReservation();
  const remove = useDeleteReservation();

  const [showCreate, setShowCreate] = useState(false);
  const [nome, setNome] = useState("");
  const [contacto, setContacto] = useState("");
  const [data, setData] = useState("");
  const [hora, setHora] = useState("");
  const [campo, setCampo] = useState("");
  const [notes, setNotes] = useState("");

  const reservations = resData?.reservations ?? [];

  function resetForm() { setNome(""); setContacto(""); setData(""); setHora(""); setCampo(""); setNotes(""); }

  function handleCreate() {
    if (!nome || !data || !hora) return;
    create.mutate({ nome, contacto, data, hora, campo, notes }, {
      onSuccess: (d) => { if (d.ok) { setShowCreate(false); resetForm(); } },
    });
  }

  return (
    <>
      <div className="admin-cms-topbar">
        <h1>Reservas</h1>
        <Button onClick={() => setShowCreate(true)}>+ Nova Reserva</Button>
      </div>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova Reserva</DialogTitle>
            <DialogDescription>Registar uma nova reserva de campo.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Nome *</Label><Input value={nome} onChange={(e) => setNome(e.target.value)} /></div>
            <div className="space-y-2"><Label>Contacto</Label><Input value={contacto} onChange={(e) => setContacto(e.target.value)} /></div>
            <div className="space-y-2"><Label>Data *</Label><Input type="date" value={data} onChange={(e) => setData(e.target.value)} /></div>
            <div className="space-y-2"><Label>Hora *</Label><Input type="time" value={hora} onChange={(e) => setHora(e.target.value)} /></div>
            <div className="space-y-2"><Label>Campo</Label><Input value={campo} onChange={(e) => setCampo(e.target.value)} placeholder="Ex: Campo 1" /></div>
            <div className="space-y-2"><Label>Notas</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          </div>
          <Button onClick={handleCreate} disabled={create.isPending} className="mt-2">
            {create.isPending ? "A criar…" : "Criar Reserva"}
          </Button>
        </DialogContent>
      </Dialog>

      <Card>
        <CardContent className="pt-4">
          <div className="mb-4">
            <select
              value={estadoFilter}
              onChange={(e) => setEstadoFilter(e.target.value)}
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
            >
              <option value="">Todos os estados</option>
              <option value="pending">Pendentes</option>
              <option value="confirmed">Confirmadas</option>
              <option value="cancelled">Canceladas</option>
            </select>
          </div>

          {isLoading ? (
            <p className="text-sm text-muted-foreground">A carregar…</p>
          ) : reservations.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma reserva.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow><TableHead>Data</TableHead><TableHead>Hora</TableHead><TableHead>Nome</TableHead><TableHead>Contacto</TableHead><TableHead>Campo</TableHead><TableHead>Estado</TableHead><TableHead></TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {reservations.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.data}</TableCell>
                    <TableCell>{r.hora}</TableCell>
                    <TableCell>{r.nome}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{r.contacto}</TableCell>
                    <TableCell>{r.campo}</TableCell>
                    <TableCell><Badge variant={ESTADO_VARIANT[r.estado] ?? "secondary"}>{ESTADO_LABEL[r.estado] || r.estado}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {r.estado === "pending" && (
                          <Button size="sm" onClick={() => update.mutate({ id: r.id, input: { estado: "confirmed" } })}>Confirmar</Button>
                        )}
                        {r.estado !== "cancelled" && (
                          <Button size="sm" variant="destructive" onClick={() => update.mutate({ id: r.id, input: { estado: "cancelled" } })}>Cancelar</Button>
                        )}
                        <Button size="sm" variant="destructive" onClick={() => { if (confirm("Eliminar?")) remove.mutate(r.id); }}>×</Button>
                      </div>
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
