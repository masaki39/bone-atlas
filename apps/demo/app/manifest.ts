import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "bone-atlas",
    short_name: "bone-atlas",
    description: "3D animations of orthopaedic disease and surgery for teaching and slides",
    start_url: "/",
    display: "browser",
    background_color: "#0f1216",
    theme_color: "#0f1216",
    icons: [192, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png" })),
  };
}
