# NAMS — Network Asset Management System (demo)

Network Asset Management System 포트폴리오 프로젝트. NetBox 방향의 자산관리
(IPAM, VLAN, Rack Elevation, Cable/Connection, Interface, Firmware/EOL,
Topology, Config Backup/Diff, RBAC, Audit Log)에 집중한 실행 가능한 데모입니다.

## 스택

- Backend: FastAPI + SQLAlchemy + PostgreSQL
- Frontend: React + TypeScript + Vite + TailwindCSS + Recharts
- Auth: JWT + RBAC (admin / operator / readonly)

## 로컬 실행

### 1. PostgreSQL

로컬에 PostgreSQL이 떠 있어야 합니다 (기본 접속 정보: `postgresql://nams:nams@localhost:5432/nams`).

```sql
CREATE USER nams WITH PASSWORD 'nams' SUPERUSER;
CREATE DATABASE nams OWNER nams;
```

### 2. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
python bootstrap.py           # 테이블 생성 + 샘플 데이터 시드
uvicorn app.main:app --reload --port 8000
```

데모 계정: `admin/admin1234` · `operator/operator1234` · `viewer/viewer1234`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

http://localhost:5173 접속.

## 참고

이 저장소는 실제 장비 자동화(Netmiko/NAPALM/SNMP)와 백그라운드 워커(Celery/Redis
기반 Ping 모니터링·야간 Config 백업·LLDP 토폴로지 자동 발견) 없이, 핵심 자산관리
화면만 구동 가능한 슬림 버전입니다. 전체 설계(모니터링·자동화 포함)는 별도 설계
문서를 참고하세요.

## 배포 (Render, 무료 티어)

### 1) PostgreSQL

Render 대시보드 → **New + → PostgreSQL** → Free 플랜으로 생성 → 생성 후
**Internal Database URL** 복사해둔다.

### 2) Backend (Web Service)

**New + → Web Service** → 이 저장소 연결 → Root Directory: `backend`

| 항목 | 값 |
|---|---|
| Build Command | `pip install -r requirements.txt && python bootstrap.py` |
| Start Command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Env: `DATABASE_URL` | 1번에서 복사한 Postgres Internal URL |
| Env: `JWT_SECRET` | Render의 "Generate" 버튼으로 임의값 생성 |
| Env: `CORS_ORIGINS_RAW` | 일단 비워두고 3번 완료 후 프론트 URL로 채운다 |

생성 후 배포된 URL을 기록해둔다 (예: `https://nam-backend.onrender.com`).

### 3) Frontend (Static Site)

**New + → Static Site** → 같은 저장소 연결 → Root Directory: `frontend`

| 항목 | 값 |
|---|---|
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |
| Env: `VITE_API_BASE_URL` | 2번에서 나온 백엔드 URL (끝에 슬래시 없이) |

### 4) 마무리

2번 백엔드 서비스의 `CORS_ORIGINS_RAW`를 3번에서 나온 프론트 URL로 채우고
Manual Deploy로 재배포한다. 이후 프론트 URL로 접속해 `admin/admin1234`로
로그인이 되면 배포 완료.

> 데모 계정 비밀번호는 공개 저장소에 노출되어 있으므로, 실제로 오래 운영할
> 계획이면 `backend/bootstrap.py`의 시드 비밀번호를 배포 후 바꾸는 것을 권장한다.
