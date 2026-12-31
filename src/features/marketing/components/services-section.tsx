import { FadeIn } from "@/features/shared/components/motion/fade-in";

const services = [
  {
    title: "01 · Tư vấn & bán xe",
    body: "Trải nghiệm trực tiếp, lựa chọn mẫu xe và phương án mua phù hợp nhu cầu.",
  },
  {
    title: "02 · Bảo hành, bảo dưỡng",
    body: "Đội ngũ kỹ thuật hỗ trợ kiểm tra xe và tư vấn chăm sóc định kỳ.",
  },
  {
    title: "03 · Phụ tùng & dịch vụ",
    body: "Liên hệ bộ phận kỹ thuật để được tư vấn phụ tùng, sửa chữa và chi phí.",
  },
];

export function ServicesSection() {
  return (
    <section
      id="dichvu"
      aria-labelledby="services-section-title"
      className="scroll-mt-[calc(var(--site-header-offset,5.5rem)-var(--site-scroll-anchor-nudge))] bg-[#f2f5fa]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <FadeIn>
          <h2 id="services-section-title" className="text-3xl font-bold">
            Đồng hành trọn hành trình
          </h2>
        </FadeIn>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {services.map((s, i) => (
            <FadeIn key={s.title} delay={i * 0.08}>
              <article className="h-full border-t-4 border-primary bg-white p-6">
                <h3 className="text-lg font-bold">{s.title}</h3>
                <p className="mt-3 text-muted-foreground">{s.body}</p>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}