import Image from "next/image";
const concepts = [
  { src: "/images/hezlee-new-homepage-design-reference.png", alt: "New HEZLEE homepage design inspiration", title: "New homepage direction — lifestyle and checkout" },
  { src: "/images/hezlee-homepage-photo-rich-concept.png", alt: "HEZLEE photo-rich homepage visual concept", title: "Photo-rich homepage concept" },
  { src: "/images/hezlee-home-concept-1.png", alt: "HEZLEE homepage visual concept one", title: "Homepage concept — soft lavender" },
  { src: "/images/hezlee-home-concept-2.png", alt: "HEZLEE homepage visual concept two", title: "Homepage concept — product-led layout" },
  { src: "/images/hezlee-pages-concept.png", alt: "HEZLEE separate pages visual concept", title: "Separate pages — shop, product, cart, checkout and admin" },
  { src: "/images/hezlee-home-concept-3.png", alt: "HEZLEE homepage visual concept three", title: "Homepage concept — pastel purple collection" }
];
export default function DesignGallery() {
  return <main className="page wrap">
    <div className="page-heading"><span className="eyebrow">HEZLEE VISUAL DIRECTION</span><h1>Design inspiration</h1><p>Generated visual references included with this project. The live website pages remain editable React components.</p></div>
    <div className="design-gallery">{concepts.map((item) => <article className="design-shot" key={item.src}><div><Image src={item.src} alt={item.alt} fill sizes="(max-width:800px) 100vw, 50vw"/></div><h2>{item.title}</h2></article>)}</div>
  </main>;
}
