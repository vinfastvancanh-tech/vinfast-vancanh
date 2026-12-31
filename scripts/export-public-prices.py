"""Extract ONLY public price columns from the store's XLSM; no macros, no private cols."""
import argparse
import datetime
import json
from pathlib import Path
from openpyxl import load_workbook

ALIASES={
 "zgoo":["zgoo"],"flazz":["flazz"],"flazz max":["flazz-max"],"evo":["evo"],
 "evo grand":["evo-grand"],"evo grand lite":["evo-grand-lite"],"evo grand ii":["evo-grand-ii"],
 "evo premia":["evo-grand-premia"],"evo premia (limited)":["evo-grand-limited"],
 "feliz ii":["feliz-ii"],"feliz 2025":["feliz-2025"],"feliz (2027)":["feliz-2027"],
 "viper":["viper"],"evo lite":["evo-lite"],"kyo":["kyo"],"kinet (2 pin)":["kinet"],
 "amio/amio s":["amio","amio-s"],"amio s2":["amio-s2"],"sadie (2 pin)":["sadie"],"rasad (2 pin)":["rasad"],
}
def amount(value,minimum,maximum,optional=False):
    if value is None and optional:return None
    if isinstance(value,bool) or not isinstance(value,(int,float)) or value!=int(value) or not minimum<=value<=maximum:
        raise ValueError("Giá hoặc phí không phải số VND hợp lệ.")
    return int(value)

def export(path,date):
    datetime.date.fromisoformat(date)
    book=load_workbook(path,read_only=True,data_only=True,keep_vba=False)
    try:
        ws=book["Bảng giá xe"]
        # Read C:G only: model, battery type, configuration, price, registration fee.
        headers=next(ws.iter_rows(min_row=7,max_row=7,min_col=3,max_col=7,values_only=True))
        if tuple(headers)!=("Loại xe","Loại pin/ắc quy","Loại hình kinh doanh","Giá bán lẻ niêm yết","Phí NN"):
            raise ValueError("Mẫu bảng đã thay đổi; dừng để kiểm tra cột công khai.")
        grouped={}
        for rownum,values in enumerate(ws.iter_rows(min_row=8,max_row=1000,min_col=3,max_col=7,values_only=True),8):
            model,_,kind,price,fee=values
            if model is None:
                if any(value is not None for value in (kind,price,fee)):
                    raise ValueError(f"Dòng {rownum}: có giá hoặc phí nhưng thiếu mã xe.")
                continue
            modelkey=" ".join(str(model).casefold().split()).replace("/ ","/").replace(" /","/")
            if modelkey not in ALIASES:raise ValueError(f"Dòng {rownum}: chưa có ánh xạ mẫu xe.")
            if kind not in ("Kèm pin","Thuê pin"):raise ValueError(f"Dòng {rownum}: hình thức pin không hợp lệ.")
            value=amount(price,1_000_000,300_000_000); fee_value=amount(fee,0,30_000_000,True)
            for slug in ALIASES[modelkey]:
                entry=grouped.setdefault(slug,{})
                if kind in entry:raise ValueError(f"Dòng {rownum}: trùng mã và loại hình.")
                entry[kind]=(value,fee_value)
        rows=[]
        for slug,options in sorted(grouped.items()):
            if "Kèm pin" not in options:raise ValueError(f"{slug}: thiếu giá kèm pin.")
            buy,buy_fee=options["Kèm pin"]; rent,rent_fee=options.get("Thuê pin",(None,None))
            if rent is not None and rent>buy:raise ValueError(f"{slug}: giá thuê pin lớn hơn giá kèm.")
            rows.append(dict(slug=slug,priceWithBatteryVnd=buy,priceRentBatteryVnd=rent,
              registrationFeeWithBatteryVnd=buy_fee,registrationFeeRentBatteryVnd=rent_fee))
        if not rows:raise ValueError("Không có dòng giá hợp lệ.")
        return dict(asOfDate=date,rows=rows)
    finally:book.close()
def main():
    p=argparse.ArgumentParser();p.add_argument("file",type=Path);p.add_argument("--as-of",required=True,help="Ngày đối chiếu YYYY-MM-DD");p.add_argument("--out",type=Path)
    a=p.parse_args(); data=json.dumps(export(a.file,a.as_of),ensure_ascii=False,indent=2)+"\n"
    if a.out:
        with a.out.open("x",encoding="utf-8") as f:f.write(data)
    else:print(data,end="")
if __name__=="__main__":main()
