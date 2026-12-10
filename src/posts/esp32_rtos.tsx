import type { BlogMeta } from "../components/blog-graph/types";

export const meta: BlogMeta = {
  title: "ESP32 RTOS",
  date: "2025-05-02",
  summary:
    "Pinning deterministic sensor polling and SPI display transfers across dual cores under FreeRTOS.",
  tags: ["hardware", "microcontrollers", "embedded"],
  readingTime: "5 min read",
  parentId: "hello_world",
  branchSide: "right",
  category: "Microcontrollers",
  thumbnail: "microcontroller",
};

export default function Esp32RtosPost() {
  return (
    <>
      <p>
        Running Wi-Fi interrupts on the same core as time-critical peripheral
        I/O quickly introduces jitter. Separating hardware polling from
        network tasks across the ESP32&apos;s two Xtensa cores restores hard
        timing guarantees.
      </p>

      <h2 className="pt-3 font-mono text-lg font-bold tracking-tight text-[#141413]">
        Core Pinning &amp; Lock-Free Queues
      </h2>

      <p>
        Core 0 handles protocol stacks and background telemetry, while Core 1
        runs a high-priority DMA and SPI render loop fed through a single-producer,
        single-consumer ring buffer—avoiding mutex priority inversion entirely.
      </p>
    </>
  );
}
