"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { adminApi } from "@/features/admin/lib/admin-api";
import { EntityContainer, EntityHeader } from "@/features/admin/components/entity-components";
import { publicPriceImportSchema, type PricePreview, type PublicPriceImport } from "@/features/vehicles/lib/price-sync";

const vnd=(value:number|null)=>value==null?"Không áp dụng / chưa có":new Intl.NumberFormat("vi-VN").format(value)+" đ";
type ApplyResult={ok:true;changeCount:number;cacheRefreshPending?:boolean};
export default function PriceSyncPage(){
  const [raw,setRaw]=useState("");
  const [preview,setPreview]=useState<PricePreview|null>(null);
  const [data,setData]=useState<PublicPriceImport|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [confirm,setConfirm]=useState(false);
  function reset(text:string){setRaw(text);setPreview(null);setData(null);setConfirm(false);setMessage("");}
  async function check(){
    setBusy(true);setMessage("");setPreview(null);setConfirm(false);setData(null);
    if(raw.length>100_000){setBusy(false);setMessage("Dữ liệu vượt quá 100 KB.");return;}
    try{
      const parsed=publicPriceImportSchema.safeParse(JSON.parse(raw));
      if(!parsed.success){setMessage("Dữ liệu không hợp lệ: "+parsed.error.issues.map(i=>i.path.join(".")+": "+i.message).slice(0,5).join("; "));return;}
      const p=await adminApi.post("vehicles/price-sync/preview",{json:parsed.data}).json<PricePreview>();
      setData(parsed.data);setPreview(p);
    }catch{setMessage("Không đọc được file JSON hoặc không lấy được bảng giá hiện tại.");}
    finally{setBusy(false);}
  }
  async function apply(){
    if(!data||!preview?.canApply||!preview.changeCount||!confirm)return;
    setBusy(true);setMessage("");
    try{
      const r=await adminApi.post("vehicles/price-sync/apply",{json:{data,previewHash:preview.previewHash}}).json<ApplyResult>();
      if(!r.ok)throw new Error();
      setMessage(`Đã cập nhật ${r.changeCount} mẫu xe.${r.cacheRefreshPending?" Bộ nhớ đệm cần kiểm tra lại.":""}`);
      setPreview(null);setData(null);setConfirm(false);
    }catch{
      setPreview(null);setData(null);setConfirm(false);
      setMessage("Chưa xác nhận cập nhật. Giá trên hệ thống có thể đã thay đổi, hãy xem trước lại và đối chiếu trước khi thử lại.");
    }finally{setBusy(false);}
  }
  return <EntityContainer variant="plain" header={<EntityHeader title="Đồng bộ bảng giá xe" trailing={<Link href="/admin/vehicles" className="text-primary underline">Về danh mục xe</Link>}/>}>
    <p className="text-sm text-muted-foreground">Chỉ nhập dữ liệu công khai đã lọc từ bảng giá: mã xe, giá kèm pin, giá thuê pin, phí làm biển số và ngày đối chiếu. Không nhập bảng nội bộ, chiết khấu, giá nhập hoặc dữ liệu khách hàng.</p>
    <p className="text-sm">Chỉ thay đổi giá xe kèm/thuê pin của mã đang công khai. Phí làm biển số hiển thị để đối chiếu; chưa tự sửa bài bảng giá, trạng thái tồn kho, màu xe hay ưu đãi.</p>
    <label className="space-y-1 text-sm" htmlFor="price-json-file">Chọn file JSON bảng giá công khai
      <Input id="price-json-file" type="file" accept=".json,application/json" disabled={busy} onChange={async e=>{
        const input=e.currentTarget;
        const f=input.files?.[0];
        // A replacement file invalidates the previous approval even if it cannot be read.
        reset("");
        if(!f)return;
        if(f.size>100_000){input.value="";setMessage("File vượt quá 100 KB.");return;}
        setBusy(true);
        try{setRaw(await f.text());}
        catch{input.value="";setMessage("Không đọc được file JSON. Vui lòng chọn lại.");}
        finally{setBusy(false);}
      }}/>
    </label>
    <Textarea value={raw} onChange={e=>reset(e.target.value)} aria-label="Dữ liệu bảng giá JSON" rows={7} disabled={busy} placeholder='{"asOfDate":"2026-12-28","rows":[...]}'/>
    <div><Button type="button" onClick={()=>void check()} disabled={!raw.trim()||busy}>Xem trước thay đổi</Button></div>
    {message&&<p role="status" className="rounded border p-3 text-sm">{message}</p>}
    {preview&&<section className="space-y-3">
      <h2 className="font-semibold">Ngày đối chiếu {preview.asOfDate} · {preview.rows.length} mẫu · {preview.changeCount} mẫu cần cập nhật</h2>
      {(!preview.canApply)&&<p role="alert" className="text-destructive text-sm">Không thể áp dụng. Thiếu mã: {preview.missing.join(", ")||"Không"}; mã ẩn: {preview.hidden.join(", ")||"Không"}; dữ liệu giá lỗi: {preview.invalid.join(", ")||"Không"}.</p>}
      <div className="overflow-auto rounded border"><table className="w-full text-sm">
      <thead><tr className="bg-muted"><th className="p-2 text-left">Xe</th><th className="p-2 text-left">Kèm pin cũ → mới</th><th className="p-2 text-left">Thuê pin cũ → mới</th><th className="p-2 text-left">Phí làm biển số kèm / thuê</th></tr></thead>
      <tbody>{preview.rows.map(r=><tr key={r.slug} className={r.changed?"bg-amber-50":""}><td className="border-t p-2">{r.name}</td><td className="border-t p-2">{vnd(r.oldWithBatteryVnd)} → {vnd(r.priceWithBatteryVnd)}</td><td className="border-t p-2">{vnd(r.oldRentBatteryVnd)} → {vnd(r.priceRentBatteryVnd)}</td><td className="border-t p-2">{vnd(r.registrationFeeWithBatteryVnd)} / {vnd(r.registrationFeeRentBatteryVnd)}</td></tr>)}</tbody></table></div>
      {preview.canApply&&preview.changeCount>0&&<div className="space-y-2">
        <label className="flex gap-2 text-sm"><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)}/> Tôi đã đối chiếu và đồng ý cập nhật các giá được đánh dấu.</label>
        <Button type="button" disabled={!confirm||busy} onClick={()=>void apply()}>Cập nhật {preview.changeCount} mẫu xe</Button>
      </div>}
      {preview.canApply&&!preview.changeCount&&<p className="text-sm">Không có giá nào cần thay đổi.</p>}
    </section>}
  </EntityContainer>;
}
