# SASUCO Project Structure

```txt
src/
  app/                  Next.js App Router pages and layout
  components/           Shared layout and UI primitives
  features/             Feature modules by business area
    dashboard/
    teachers/
    students/
    rooms/
    courses/
    schedules/
    enrollments/
    export/
  lib/                  Local utilities, CSV export, storage helpers, business rules
  store/                Zustand store persisted to localStorage
  types/                Domain entities and status types
  validation/           Zod schemas for react-hook-form
```

## Feature Responsibilities

- `teachers`: CRUD giang vien, active/inactive, chan xoa khi dang gan voi lich/khoa hoc chua ket thuc.
- `students`: CRUD hoc vien, active/inactive, chan trung lich khi dang ky.
- `rooms`: CRUD phong hoc, suc chua, active/inactive, chan dat trung gio.
- `courses`: CRUD khoa hoc, trang thai `draft/enrolling/scheduled/ongoing/completed/cancelled`.
- `schedules`: Quan ly session, chong trung gio cho giang vien va phong hoc.
- `enrollments`: Dang ky hoc vien, kiem tra trang thai khoa hoc, suc chua phong, trung lich hoc vien.
- `dashboard`: Tong quan so lieu va canh bao khoa hoc sap khai giang thieu hoc vien.
- `export`: Xuat CSV co BOM UTF-8 de Excel doc tieng Viet khong loi font.
