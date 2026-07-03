"use client";

import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { RoomForm } from "@/features/rooms/components/room-form";
import { RoomsTable } from "@/features/rooms/components/rooms-table";
import type { Room } from "@/lib/types";
import { useSasucoStore } from "@/stores/sasuco.store";
import type { RoomFormValues } from "@/validation/room-schema";

const pageSize = 8;

export function RoomsView() {
  const rooms = useSasucoStore((state) => state.rooms);
  const addRoom = useSasucoStore((state) => state.addRoom);
  const updateRoom = useSasucoStore((state) => state.updateRoom);
  const deleteRoom = useSasucoStore((state) => state.deleteRoom);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editingRoom, setEditingRoom] = useState<Room | undefined>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState<string | undefined>();
  const filteredRooms = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return rooms;
    return rooms.filter((room) => [room.code, room.name, room.location, room.status].filter(Boolean).join(" ").toLowerCase().includes(keyword));
  }, [query, rooms]);
  const totalPages = Math.max(1, Math.ceil(filteredRooms.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRooms = filteredRooms.slice((safePage - 1) * pageSize, safePage * pageSize);
  function closeForm() { setEditingRoom(undefined); setMessage(undefined); setIsFormOpen(false); }
  function handleSubmit(values: RoomFormValues) {
    if (editingRoom) {
      const result = updateRoom(editingRoom.id, values);
      if (!result.ok) { setMessage(result.error); return; }
      setEditingRoom(undefined); setIsFormOpen(false); setMessage(`Đã cập nhật phòng ${values.code} - ${values.name}.`); return;
    }
    addRoom(values); setIsFormOpen(false); setMessage(`Đã thêm phòng ${values.code} - ${values.name}.`);
  }
  function handleDelete(room: Room) { const result = deleteRoom(room.id); setMessage(result.ok ? `Đã xóa phòng ${room.code} - ${room.name}.` : result.error); }
  return (
    <section className="space-y-5">
      <PageHeader action={<button className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800" onClick={() => { setEditingRoom(undefined); setMessage(undefined); setIsFormOpen(true); }} type="button"><Plus className="h-4 w-4" />Thêm phòng</button>} title="Phòng học" description="Quản lý sức chứa, vị trí và trạng thái phòng học." />
      {message && !isFormOpen ? <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</div> : null}
      {isFormOpen ? <RoomForm error={message} onCancel={closeForm} onSubmit={handleSubmit} room={editingRoom} /> : null}
      <div className="rounded-md border border-slate-200 bg-white p-4"><label className="relative block max-w-xl"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input className="input pl-9" onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Tìm theo mã, tên, vị trí, trạng thái" value={query} /></label></div>
      <RoomsTable rooms={paginatedRooms} page={safePage} pageSize={pageSize} totalItems={filteredRooms.length} onPageChange={setPage} onEdit={(room) => { setEditingRoom(room); setMessage(undefined); setIsFormOpen(true); }} onDelete={handleDelete} />
    </section>
  );
}
