"use client";

import { useOrders, useSync } from "@/lib/domain/admin/hooks";
import { useReservations } from "@/lib/domain/admin/reservations/hooks";
import { useLessons } from "@/lib/domain/admin/lessons/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function AdminResumo({ totalProdutos }: { totalProdutos: number }) {
  const sync = useSync();
  const { data: ordersData } = useOrders();
  const { data: reservationsData } = useReservations();
  const { data: lessonsData } = useLessons();

  const orders = ordersData?.orders ?? [];
  const reservations = reservationsData?.reservations ?? [];
  const lessons = lessonsData?.lessons ?? [];

  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const today = new Date().toISOString().slice(0, 10);
  const todayReservations = reservations.filter((r) => r.data === today && r.estado !== "cancelled").length;
  const todayLessons = lessons.filter((l) => l.data === today && l.estado !== "cancelled").length;

  return (
    <>
      <div className="admin-cms-topbar"><h1>Resumo</h1></div>
      <div className="kpi-grid">
        <div className="kpi"><b>{totalProdutos}</b><span>Produtos</span></div>
        <div className="kpi"><b>{orders.length}</b><span>Encomendas total</span></div>
        <div className="kpi"><b>{pendingOrders}</b><span>Encomendas pendentes</span></div>
        <div className="kpi"><b>{orders.filter((o) => o.status === "invoiced").length}</b><span>Faturadas</span></div>
        <div className="kpi"><b>{reservations.length}</b><span>Reservas total</span></div>
        <div className="kpi"><b>{todayReservations}</b><span>Reservas hoje</span></div>
        <div className="kpi"><b>{lessons.length}</b><span>Aulas total</span></div>
        <div className="kpi"><b>{todayLessons}</b><span>Aulas hoje</span></div>
      </div>
      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 pt-6">
          <Button onClick={() => sync.mutate()} disabled={sync.isPending}>
            {sync.isPending ? "A sincronizar…" : "Sincronizar com Vendus"}
          </Button>
          {sync.data?.ok && <span className="text-sm text-muted-foreground">Sincronizado ✓ {sync.data.total} produtos</span>}
          {sync.data?.error && <span className="text-sm text-destructive">Erro: {sync.data.error}</span>}
        </CardContent>
      </Card>
    </>
  );
}
