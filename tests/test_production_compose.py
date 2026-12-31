import importlib.util
from pathlib import Path
import unittest
from copy import deepcopy
spec=importlib.util.spec_from_file_location("composecheck",Path(__file__).resolve().parents[1]/"deploy/scripts/check-production-compose.py")
mod=importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
class CheckProduction(unittest.TestCase):
    def setUp(self):
        self.env={"APP_URL":"https://vinfastvancanh.vn","NEXT_PUBLIC_APP_URL":"https://vinfastvancanh.vn","SEO_CANONICAL_URL":"https://vinfastvancanh.vn","SEO_INDEXING_ENABLED":"true","BETTER_AUTH_URL":"https://admin.vinfastvancanh.vn","ADMIN_PUBLIC_HOST":"admin.vinfastvancanh.vn","ALLOW_PUBLIC_SIGNUP":"false","RUN_DB_SEED":"false","BETTER_AUTH_SECRET":"a"*32,"LANDING_API_KEY":"b"*32}
        def mount(target,source):return {"target":target,"source":source}
        v=[mount("/app/uploads","vinfast_uploads"),mount("/app/backups","vinfast_backups")]
        self.c={"services":{"app":{"ports":[{"host_ip":"127.0.0.1","published":"3001","target":3000,"protocol":"tcp"}],"volumes":v,"environment":self.env},"worker":{"volumes":deepcopy(v)},"postgres":{"volumes":[mount("/var/lib/postgresql/data","vinfast_pg")]},"redis":{"volumes":[mount("/data","vinfast_redis")]}}}
    def test_expected_production(self):self.assertEqual(mod.check(self.c),[])
    def test_extra_port(self):
        self.c["services"]["app"]["ports"].append({"target":3000,"published":"3000"})
        self.assertTrue(mod.check(self.c))
    def test_nor_public_db_nor_redis(self):
        self.c["services"]["postgres"]["ports"]=[{"target":5432,"published":"5433"}]
        self.c["services"]["redis"]["ports"]=[{"target":6379,"published":"6379"}]
        self.assertEqual(len([x for x in mod.check(self.c) if "publish" in x]),2)
    def test_volume_and_config(self):
        self.c["services"]["app"]["volumes"]=[]
        self.env["SEO_CANONICAL_URL"]="http://localhost:3000"
        self.env["ALLOW_PUBLIC_SIGNUP"]="true"
        self.env["LANDING_API_KEY"]="changeme"
        errors=mod.check(self.c);self.assertGreaterEqual(len(errors),5);self.assertTrue(all("changeme" not in x for x in errors))
if __name__=="__main__":unittest.main()
