# de03 - User Management App

Ứng dụng web Node.js + Express + PostgreSQL quản lý bảng `user(id, name)`.

## Cách chạy local

1. Cài dependencies: `npm install`
2. Thiết lập biến môi trường `DATABASE_URL` (PostgreSQL).
3. Chạy ứng dụng: `npm start` (mở `http://localhost:3000`).
4. Hoặc chạy nhanh kèm DB bằng Docker: `docker compose up -d --build`.

## Cách deploy (CI/CD)

- Mỗi khi push lên nhánh `main` hoặc merge Pull Request vào `main`, workflow `.github/workflows/deploy.yml` trên GitHub Actions sẽ kiểm tra code và tự động gọi Deploy Hook để deploy lên Render.
