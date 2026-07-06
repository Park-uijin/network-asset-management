"""데모용 부트스트랩: 실제 프로젝트라면 Alembic 마이그레이션을 쓰지만,
지금은 빠르게 뜨는 게 목적이라 create_all + 시드 데이터로 대신한다."""
import datetime as dt

from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.core.security import hash_password
import app.models  # noqa: F401  (모든 모델을 Base에 등록시키기 위한 import)

from app.models.site import Site, Rack
from app.models.vendor import Vendor, DeviceModel
from app.models.tag import Tag
from app.models.device import Device
from app.models.user import Role, User
from app.models.ipam import Vlan, IpSubnet, IpAddress
from app.models.interface import Interface
from app.models.cable import Cable
from app.models.topology import TopologyLink
from app.models.config_file import ConfigFile


SAMPLE_CONFIG = """hostname {name}
!
interface GigabitEthernet0/1
 description uplink
 ip address 10.0.{n}.1 255.255.255.0
!
ip route 0.0.0.0 0.0.0.0 10.0.{n}.254
!
end
"""


def run():
    print("creating tables...")
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        if db.query(Role).count() > 0:
            print("already seeded, skipping")
            return

        print("seeding roles & users...")
        roles = {}
        for name, desc in [("admin", "전체 권한"), ("operator", "등록/수정 가능"), ("readonly", "조회 전용")]:
            role = Role(name=name, description=desc)
            db.add(role)
            db.flush()
            roles[name] = role

        db.add(User(username="admin", email="admin@nams.local", full_name="System Admin",
                     password_hash=hash_password("admin1234"), role_id=roles["admin"].id))
        db.add(User(username="operator", email="operator@nams.local", full_name="NOC Operator",
                     password_hash=hash_password("operator1234"), role_id=roles["operator"].id))
        db.add(User(username="viewer", email="viewer@nams.local", full_name="Read Only",
                     password_hash=hash_password("viewer1234"), role_id=roles["readonly"].id))
        db.commit()

        print("seeding sites & racks...")
        site_seoul = Site(code="SEL-DC1", name="서울 IDC 1", region="Seoul")
        site_busan = Site(code="BSN-DC1", name="부산 IDC 1", region="Busan")
        db.add_all([site_seoul, site_busan])
        db.commit()

        rack_a1 = Rack(site_id=site_seoul.id, name="A-01", row_label="A", unit_capacity=42)
        rack_a2 = Rack(site_id=site_seoul.id, name="A-02", row_label="A", unit_capacity=42)
        rack_b1 = Rack(site_id=site_busan.id, name="B-01", row_label="B", unit_capacity=42)
        db.add_all([rack_a1, rack_a2, rack_b1])
        db.commit()

        print("seeding vendors & models...")
        vendors = {}
        for name in ["Cisco", "Juniper", "Arista", "Fortigate"]:
            v = Vendor(name=name)
            db.add(v)
            db.flush()
            vendors[name] = v

        model_catalyst = DeviceModel(vendor_id=vendors["Cisco"].id, model_name="Catalyst 9300",
                                      eol_date=dt.date(2029, 1, 1), eos_date=dt.date(2031, 1, 1),
                                      recommended_os_version="17.09.04")
        model_nexus = DeviceModel(vendor_id=vendors["Cisco"].id, model_name="Nexus 93180",
                                   eol_date=dt.date(2027, 6, 1), eos_date=dt.date(2029, 6, 1),
                                   recommended_os_version="10.2(5)")
        model_ex = DeviceModel(vendor_id=vendors["Juniper"].id, model_name="EX4300",
                                eol_date=dt.date(2026, 3, 1), eos_date=dt.date(2028, 3, 1),
                                recommended_os_version="21.4R3")
        model_7050 = DeviceModel(vendor_id=vendors["Arista"].id, model_name="7050X3",
                                  recommended_os_version="4.30.2F")
        model_fg = DeviceModel(vendor_id=vendors["Fortigate"].id, model_name="FortiGate 100F",
                                recommended_os_version="7.4.3")
        db.add_all([model_catalyst, model_nexus, model_ex, model_7050, model_fg])
        db.commit()

        print("seeding tags...")
        tag_core = Tag(name="core", color="teal")
        tag_edge = Tag(name="edge", color="blue")
        tag_prod = Tag(name="production", color="green")
        db.add_all([tag_core, tag_edge, tag_prod])
        db.commit()

        print("seeding devices...")
        devices_spec = [
            ("core-sw01.sel", "10.10.0.1", vendors["Cisco"], model_catalyst, site_seoul, rack_a1, 40, 1, "17.09.04", [tag_core, tag_prod]),
            ("core-sw02.sel", "10.10.0.2", vendors["Cisco"], model_catalyst, site_seoul, rack_a1, 38, 1, "17.06.01", [tag_core, tag_prod]),
            ("dist-sw01.sel", "10.10.0.10", vendors["Arista"], model_7050, site_seoul, rack_a1, 20, 1, "4.30.2F", [tag_edge]),
            ("fw01.sel", "10.10.0.20", vendors["Fortigate"], model_fg, site_seoul, rack_a2, 40, 2, "7.4.3", [tag_edge, tag_prod]),
            ("edge-rtr01.sel", "10.10.0.30", vendors["Juniper"], model_ex, site_seoul, rack_a2, 30, 1, "21.2R3", [tag_edge]),
            ("acc-sw01.sel", "10.10.1.1", vendors["Cisco"], model_nexus, site_seoul, rack_a2, 10, 1, "10.2(5)", [tag_prod]),
            ("core-sw01.bsn", "10.20.0.1", vendors["Cisco"], model_catalyst, site_busan, rack_b1, 40, 1, "17.09.04", [tag_core, tag_prod]),
            ("fw01.bsn", "10.20.0.20", vendors["Fortigate"], model_fg, site_busan, rack_b1, 30, 2, "7.2.0", [tag_edge]),
        ]

        devices = []
        for hostname, ip, vendor, model, site, rack, u_pos, u_size, os_ver, tags in devices_spec:
            device = Device(
                hostname=hostname, mgmt_ip=ip, os_version=os_ver, device_type="switch",
                vendor_id=vendor.id, device_model_id=model.id, site_id=site.id,
                rack_id=rack.id, rack_unit_position=u_pos, rack_units=u_size,
                serial_number=f"SN-{hostname.upper()}", status="active",
                maintenance_expiry=dt.date.today() + dt.timedelta(days=45),
            )
            device.tags = tags
            db.add(device)
            devices.append(device)
        db.commit()

        print("seeding interfaces...")
        for device in devices[:3]:
            for i in range(1, 5):
                db.add(Interface(
                    device_id=device.id, name=f"Gi0/{i}", if_type="physical",
                    speed_mbps=1000, admin_status="up",
                    oper_status="up" if i <= 2 else "down",
                    description=f"link {i}",
                ))
        db.commit()

        print("seeding IPAM...")
        subnet1 = IpSubnet(site_id=site_seoul.id, network_cidr="10.10.0.0/24", gateway="10.10.0.254",
                            description="Seoul mgmt")
        subnet2 = IpSubnet(site_id=site_busan.id, network_cidr="10.20.0.0/24", gateway="10.20.0.254",
                            description="Busan mgmt")
        db.add_all([subnet1, subnet2])
        db.commit()

        for device in devices:
            subnet = subnet1 if device.site_id == site_seoul.id else subnet2
            db.add(IpAddress(subnet_id=subnet.id, ip_address=str(device.mgmt_ip),
                              status="used", device_id=device.id))
        db.commit()

        db.add(Vlan(site_id=site_seoul.id, vlan_number=10, name="SERVER", description="서버 VLAN"))
        db.add(Vlan(site_id=site_seoul.id, vlan_number=20, name="MGMT", description="관리 VLAN"))
        db.add(Vlan(site_id=site_busan.id, vlan_number=10, name="SERVER", description="서버 VLAN"))
        db.commit()

        print("seeding cable & topology...")
        core1_if = db.query(Interface).filter_by(device_id=devices[0].id, name="Gi0/1").first()
        core2_if = db.query(Interface).filter_by(device_id=devices[1].id, name="Gi0/1").first()
        if core1_if and core2_if:
            db.add(Cable(interface_a_id=core1_if.id, interface_b_id=core2_if.id,
                          cable_type="dac-passive", status="connected", length_m=2, label="CORE-LINK-01"))

        db.add(TopologyLink(device_a_id=devices[0].id, device_b_id=devices[1].id,
                             link_type="ethernet", discovered_via="manual",
                             last_seen=dt.datetime.now(dt.timezone.utc)))
        db.add(TopologyLink(device_a_id=devices[0].id, device_b_id=devices[2].id,
                             link_type="ethernet", discovered_via="manual",
                             last_seen=dt.datetime.now(dt.timezone.utc)))
        db.add(TopologyLink(device_a_id=devices[2].id, device_b_id=devices[3].id,
                             link_type="ethernet", discovered_via="manual",
                             last_seen=dt.datetime.now(dt.timezone.utc)))
        db.add(TopologyLink(device_a_id=devices[3].id, device_b_id=devices[4].id,
                             link_type="ethernet", discovered_via="manual",
                             last_seen=dt.datetime.now(dt.timezone.utc)))
        db.commit()

        print("seeding config sample...")
        content = SAMPLE_CONFIG.format(name=devices[0].hostname, n=10)
        import hashlib
        db.add(ConfigFile(
            device_id=devices[0].id, config_type="running", version_no=1,
            content=content, content_hash=hashlib.sha256(content.encode()).hexdigest(),
            file_size=len(content.encode()), source="manual_upload",
            uploaded_at=dt.datetime.now(dt.timezone.utc),
        ))
        content_v2 = content.replace("description uplink", "description uplink-to-core-sw02")
        db.add(ConfigFile(
            device_id=devices[0].id, config_type="running", version_no=2,
            content=content_v2, content_hash=hashlib.sha256(content_v2.encode()).hexdigest(),
            file_size=len(content_v2.encode()), source="manual_upload",
            uploaded_at=dt.datetime.now(dt.timezone.utc),
        ))
        db.commit()

        print("done.")
    finally:
        db.close()


if __name__ == "__main__":
    run()
