import { ContactForm } from "@/features/marketing/components/contact-form";
import {
  PDP_SECTION_PADDING_CLASS,
  PDP_SECTION_SCROLL_MT_CLASS,
  VehiclePdpSectionSubtitle,
  VehiclePdpSectionTitle,
} from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-section-title";

type VehiclePdpLeadFooterProps = {
  vehicleId: string;
  vehicleName: string;
};

export function VehiclePdpLeadFooter({
  vehicleId,
  vehicleName,
}: VehiclePdpLeadFooterProps) {
  return (
    <section
      className={`bg-white ${PDP_SECTION_SCROLL_MT_CLASS} ${PDP_SECTION_PADDING_CLASS}`}
      data-ebike-pdp-section="lead-footer"
    >
      <div
        id="lead-pdp-footer-wrapper"
        className="lead-pdp-footer-wrapper mx-auto max-w-xl"
      >
        <ContactForm
          variant="pdp-footer"
          pdpRevealStagger
          pdpLeadTitle={
            <VehiclePdpSectionTitle>Đăng ký tư vấn</VehiclePdpSectionTitle>
          }
          pdpLeadSubtitle={
            <VehiclePdpSectionSubtitle>
              Đăng ký ngay để nhận ưu đãi mới nhất và tư vấn từ VinFast.
            </VehiclePdpSectionSubtitle>
          }
          lockedVehicle={{ id: vehicleId, name: vehicleName }}
        />
      </div>
    </section>
  );
}