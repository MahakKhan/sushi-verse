import meta from "@/lib/sprite-meta.json";

const sizes = meta.sizes as unknown as Record<string, [number, number]>;
const PROPS = new Set(["stick", "nigiri", "rice", "salmon"]);
export const spriteSrc = (n: string) =>
  n === "ribbon" ? "/assets/sauces/ribbon.webp" : `/assets/${PROPS.has(n) ? "chopsticks" : "ingredients"}/${n}.webp`;

export default function Sprite({ n, className = "", eager, style }: { n: string; className?: string; eager?: boolean; style?: React.CSSProperties }) {
  const [w, h] = sizes[n];
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={spriteSrc(n)} width={w} height={h} alt="" draggable={false} decoding="async" loading={eager ? "eager" : "lazy"} className={className} style={style} />;
}
