from ipaddress import ip_network
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.ipam import IpSubnet, IpAddress


def find_subnet_for_ip(db: Session, ip: str) -> IpSubnet | None:
    return db.execute(
        select(IpSubnet).where(func.inet(ip).op("<<=")(IpSubnet.network_cidr))
    ).scalars().first()


def is_ip_duplicate(db: Session, ip: str) -> bool:
    return db.query(IpAddress).filter(IpAddress.ip_address == ip).first() is not None


def register_ip(
    db: Session, ip: str, status: str = "used",
    device_id: str | None = None, interface_id: str | None = None, description: str | None = None,
) -> IpAddress:
    if is_ip_duplicate(db, ip):
        raise ValueError(f"이미 등록된 IP입니다: {ip}")
    subnet = find_subnet_for_ip(db, ip)
    if subnet is None:
        raise ValueError(f"{ip}를 포함하는 서브넷이 등록되어 있지 않습니다")

    record = IpAddress(
        ip_address=ip, subnet_id=subnet.id, status=status,
        device_id=device_id, interface_id=interface_id, description=description,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def subnet_utilization(db: Session, subnet: IpSubnet) -> dict:
    network = ip_network(subnet.network_cidr)
    usable_hosts = network.num_addresses - 2 if network.num_addresses > 2 else network.num_addresses
    used = db.query(IpAddress).filter(IpAddress.subnet_id == subnet.id, IpAddress.status != "free").count()
    usable_hosts = max(usable_hosts, 1)
    return {
        "subnet": str(network),
        "usable_hosts": usable_hosts,
        "used": used,
        "utilization_pct": round(used / usable_hosts * 100, 1),
    }
