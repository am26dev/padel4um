"use client";

import { useState } from "react";
import { useLessons, useCreateLesson, useUpdateLesson, useDeleteLesson } from "@/lib/domain/admin/lessons/hooks";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const ESTADO_LABEL: Record<string, string> = { pending: "Pendente", confirmed: "Confirmada", done: "Realizada", cancelled: "Cancelada" };
const ESTADO_VARIANT: Record<string, "secondary" | "default" | "destructive" | "outline"> = { pending: "secondary", confirmed: "default", done: "default", cancelled: "destructive" };

export function AdminAulas() {
  const [estadoFilter, setEstadoFilter] = useState("");
  const { data: lesData, isLoading } = useLessons(estadoFilter ? { estado: estadoFilter } : undefined);
  const create = useCreateLesson();
  const update = useUpdateLesson();
  const remove = useDeleteLesson();

  const [showCreate, setShowCreate] = useState(false);
  const [aluno, setAluno] = useState("");
  const [contacto, setContacto] = useState("");
  const [professor, setProfessor] = useState("");
  const [data, setData] = useState("");
  const [hora, setHora] = useState("");
  const [notes, setNotes] = useState("");

  const lessons = lesData?.lessons ?? [];

  function resetForm() { setAluno(""); setContacto(""); setProfessor(""); setData(""); setHora(""); setNotes(""); }

  function handleCreate() {
    if (!aluno || !data || !hora) return;
    create.mutate({ aluno, contacto, professor, data, hora, notes }, {
      onSuccess: (d) => { if (d.ok) { setShowCreate(false); resetForm(); } },
    });
  }

  return (
    <>
      <div className="admin-cms-topbar">
        <h1>Aulas</h1>
        <Button onClick={() => setShowCreate(true)}>+ Nova Aula</Button>
      </div>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova Aula</DialogTitle>
            <DialogDescription>Registar uma nova aula no clube.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Aluno *</Label><Input value={aluno} onChange={(e) => setAluno(e.target.value)} /></div>
            <div className="space-y-2"><Label>Contacto</Label><Input value={contacto} onChange={(e) => setContacto(e.target.value)} /></div>
            <div className="space-y-2"><Label>Professor</Label><Input value={professor} onChange={(e) => setProfessor(e.target.value)} /></div>
            <div className="space-y-2"><Label>Data *</Label><Input type="date" value={data} onChange={(e) => setData(e.target.value)} /></div>
            <div className="space-y-2"><Label>Hora *</Label><Input type="time" value={hora} onChange={(e) => setHora(e.target.value)} /></div>
            <div className="space-y-2"><Label>Notas</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          </div>
          <Button onClick={handleCreate} disabled={create.isPending} className="mt-2">
            {create.isPending ? "A criar…" : "Criar Aula"}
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
              <option value="done">Realizadas</option>
              <option value="cancelled">Canceladas</option>
            </select>
          </div>

          {isLoading ? (
            <p className="text-sm text-muted-foreground">A carregar…</p>
          ) : lessons.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma aula.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow><TableHead>Data</TableHead><TableHead>Hora</TableHead><TableHead>Aluno</TableHead><TableHead>Professor</TableHead><TableHead>Contacto</TableHead><TableHead>Estado</TableHead><TableHead></TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {lessons.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell>{l.data}</TableCell>
                    <TableCell>{l.hora}</TableCell>
                    <TableCell>{l.aluno}</TableCell>
                    <TableCell>{l.professor}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{l.contacto}</TableCell>
                    <TableCell><Badge variant={ESTADO_VARIANT[l.estado] ?? "secondary"}>{ESTADO_LABEL[l.estado] || l.estado}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {l.estado === "pending" && (
                          <Button size="sm" onClick={() => update.mutate({ id: l.id, input: { estado: "confirmed" } })}>Confirmar</Button>
                        )}
                        {l.estado === "confirmed" && (
                          <Button size="sm" onClick={() => update.mutate({ id: l.id, input: { estado: "done" } })}>Realizada</Button>
                        )}
                        {l.estado !== "cancelled" && l.estado !== "done" && (
                          <Button size="sm" variant="destructive" onClick={() => update.mutate({ id: l.id, input: { estado: "cancelled" } })}>Cancelar</Button>
                        )}
                        <Button size="sm" variant="destructive" onClick={() => { if (confirm("Eliminar?")) remove.mutate(l.id); }}>×</Button>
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
