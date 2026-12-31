import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="grid min-h-[480px] overflow-hidden bg-[#101e37] text-white lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-[7vw]">
        <p className="text-xs font-extrabold tracking-[0.2em] text-[#62a5ff] uppercase">
          Đại lý xe máy điện VinFast 3S
        </p>
        <h1 className="mt-4 text-4xl leading-tight font-bold sm:text-5xl lg:text-6xl">
          Khởi đầu
          <br />
          hành trình xanh.
        </h1>
        <Button asChild size="lg" className="mt-8 w-fit">
          <Link href="#xe">Khám phá dòng xe</Link>
        </Button>
      </div>
      <div className="relative min-h-[260px] lg:min-h-[390px]">
        <Image
          src="/api/media/vehicles/colors/0e66588a-d0a5-4aeb-b497-d9cc942d128b/feliz.webp"
          alt="Xe máy điện VinFast Feliz II"
          fill
          className="object-cover object-center"
          priority
          sizes="(max-width: 1024px) 100vw, 55vw"
        />
      </div>
    </section>
  );
}