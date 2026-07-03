# SASUCO Training Center

Ứng dụng quản lý trung tâm đào tạo SASUCO, xây dựng bằng Next.js App Router + TypeScript. Dự án chạy hoàn toàn phía frontend, không dùng backend, API hay database. Dữ liệu được lưu trong `localStorage` bằng Zustand persist.

## Tech Stack

- Next.js App Router
- TypeScript
- TailwindCSS
- Zustand persist `localStorage`
- react-hook-form
- zod

## Cài Đặt Và Chạy Dự Án

Yêu cầu môi trường:

- Node.js 18.18 trở lên
- npm

Clone source hoặc mở thư mục dự án, sau đó cài dependencies:

```bash
npm install
```

Chạy môi trường development:

```bash
npm run dev
```

Mở trình duyệt tại:

```txt
http://localhost:3000
```

Build production:

```bash
npm run build
```

Chạy bản production sau khi build:

```bash
npm run start
```

Kiểm tra chất lượng build:

```bash
npm run build
```

## Chức Năng Chính

- Dashboard tổng quan cho ban giám đốc
- CRUD giảng viên
- CRUD học viên
- CRUD phòng học
- CRUD khóa học và nhiều buổi học
- Quản lý lịch học
- Đăng ký học viên vào khóa học
- Chống trùng lịch giảng viên, phòng học, học viên
- Tự động cập nhật vòng đời khóa học
- Export CSV UTF-8 BOM để Excel đọc tiếng Việt không lỗi font
- Tìm kiếm phản hồi ngay khi gõ
- Phân trang danh sách dài
- Thông báo lỗi nghiệp vụ bằng tiếng Việt

## Các Route

```txt
/              Dashboard
/teachers      Quản lý giảng viên
/students      Quản lý học viên
/rooms         Quản lý phòng học
/courses       Quản lý khóa học
/schedules     Quản lý lịch học
/enrollments   Đăng ký học viên
/export        Export CSV
```

## Lưu Dữ Liệu

Dữ liệu được lưu trong `localStorage` với key:

```txt
sasuco-training-center-v1
```

Nếu cần reset dữ liệu khi test, có thể xóa key này trong DevTools của trình duyệt.

## Kiến Trúc Ngắn

```txt
src/
  app/                  Next.js App Router, layout và route pages
  components/           Layout, UI dùng chung và system components
  features/             Màn hình nghiệp vụ theo từng module
    dashboard/
    teachers/
    students/
    rooms/
    courses/
    schedules/
    enrollments/
    export/
  lib/                  Domain types, business rules, conflict checking, CSV helpers
  stores/               Zustand store persist localStorage
  validation/           Zod schemas dùng với react-hook-form
```

Luồng dữ liệu chính:

- UI form dùng `react-hook-form` và `zod` để validate dữ liệu đầu vào.
- Dữ liệu sau khi hợp lệ được ghi vào `useSasucoStore`.
- Zustand persist tự lưu state xuống `localStorage`, nên reload trình duyệt không mất dữ liệu.
- Các rule nghiệp vụ như chống trùng lịch, sức chứa phòng, trạng thái khóa học và hủy enrollment được đặt trong `src/lib` và `src/stores`.
- Export CSV dùng UTF-8 BOM trong `src/lib/csv.ts` để Excel mở tiếng Việt đúng font.

Các file nghiệp vụ quan trọng:

- `src/lib/types.ts`: entity và enum trạng thái
- `src/lib/conflict.ts`: chống trùng lịch giáo viên, phòng học, học viên
- `src/lib/course-status.ts`: tự động cập nhật vòng đời khóa học
- `src/lib/csv.ts`: tạo và tải CSV UTF-8 BOM
- `src/stores/sasuco.store.ts`: state chính, CRUD và persist localStorage

## Ghi Chú

Dự án không cần cấu hình `.env`, không cần database và không cần chạy server backend.
