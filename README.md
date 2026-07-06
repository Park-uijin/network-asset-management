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
