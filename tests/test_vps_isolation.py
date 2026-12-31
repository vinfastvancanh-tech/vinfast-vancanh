import copy
import importlib.util
import pathlib
import unittest

file=pathlib.Path(__file__).resolve().parents[1]/"deploy/scripts/check-vps-isolation.py"
spec=importlib.util.spec_from_file_location("check_vps",file)
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

def fixture(mode):
    project="vf-stage-test" if mode=="stage" else "vinfast-landing"
    req={k:v for k,v in m.VOLUMES.items() if mode!="stage" or k!="worker"}
    cfg={"name":project,"services":{},"volumes":{}}
    inspected=[]
    for svc,vols in req.items():
        data={"volumes":[{"type":"volume","source":v,"target":p} for p,v in vols.items()],"ports":[]}
        if mode=="stage":
            data["networks"]={"isolated":None}
        cfg["services"][svc]=data
        for v in vols.values():
            cfg["volumes"][v]={"name":project+"_"+v}
        inspected.append({"Config":{"Labels":{"com.docker.compose.service":svc}},"Mounts":[{"Destination":p,"Type":"volume","Name":project+"_"+v} for p,v in vols.items()]})
    cfg["services"]["app"]["ports"]=[{"host_ip":"127.0.0.1","published":"13001" if mode=="stage" else "3001","target":3000}]
    cfg["services"]["app"]["image"]="vinfast-landing:"+"a"*40
    env={"RUN_DB_SEED":"false"}
    if mode=="production":
        cfg["services"]["worker"]["image"]="vinfast-landing:"+"a"*40
        env.update({"APP_URL":"https://vinfastvancanh.vn","NEXT_PUBLIC_APP_URL":"https://vinfastvancanh.vn","BETTER_AUTH_URL":"https://admin.vinfastvancanh.vn","SEO_CANONICAL_URL":"https://vinfastvancanh.vn","SEO_INDEXING_ENABLED":"true","ALLOW_PUBLIC_SIGNUP":"false","ADMIN_PUBLIC_HOST":"admin.vinfastvancanh.vn","BETTER_AUTH_SECRET":"a"*32,"LANDING_API_KEY":"b"*32})
    else:
        cfg["networks"]={"isolated":{"internal":True,"name":project+"_isolated"}}
        env.update({"SEO_INDEXING_ENABLED":"false","DATABASE_URL":"postgresql://stage:stage-local-os-only@postgres:5432/stage","REDIS_URL":"redis://redis:6379"})
    cfg["services"]["app"]["environment"]=env
    return cfg, [] if mode=="stage" else inspected, project

class TestVPSIsolation(unittest.TestCase):
    def test_valid(self):
        for mode in ("production","stage"):
            cfg,i,p=fixture(mode)
            self.assertEqual(m.check(mode,cfg,i,p),[])
    def test_wrong_volume(self):
        cfg,i,p=fixture("production")
        i[0]["Mounts"][0]["Name"]="other_project_uploads"
        self.assertTrue(m.check("production",cfg,i,p))
    def test_stage_reuses_prod(self):
        cfg,i,p=fixture("stage")
        prod,pi,pp=fixture("production")
        cfg["volumes"]["vinfast_pg"]["name"]=pp+"_vinfast_pg"
        self.assertTrue(m.check("stage",cfg,pi,p))
    def test_public_ports(self):
        cfg,i,p=fixture("stage")
        cfg["services"]["app"]["ports"][0]["host_ip"]="0.0.0.0"
        self.assertTrue(m.check("stage",cfg,i,p))
    def test_stage_network(self):
        cfg,i,p=fixture("stage")
        cfg["networks"]["isolated"]["internal"]=False
        self.assertTrue(m.check("stage",cfg,i,p))
    def test_stage_fixed_container_name(self):
        cfg,i,p=fixture("stage")
        cfg["services"]["app"]["container_name"]="vinfast-app"
        self.assertTrue(m.check("stage",cfg,i,p))
    def test_stage_worker(self):
        cfg,i,p=fixture("stage")
        cfg["services"]["worker"]={}
        self.assertTrue(m.check("stage",cfg,i,p))
    def test_wrong_project(self):
        cfg,i,p=fixture("production")
        self.assertTrue(m.check("production",cfg,i,"other"))
    def test_seed(self):
        cfg,i,p=fixture("production")
        cfg["services"]["app"]["environment"]["RUN_DB_SEED"]="true"
        self.assertTrue(m.check("production",cfg,i,p))
    def test_stage_real_db(self):
        cfg,i,p=fixture("stage")
        cfg["services"]["app"]["environment"]["DATABASE_URL"]="postgresql://actual"
        self.assertTrue(m.check("stage",cfg,i,p))
if __name__=="__main__":unittest.main()
