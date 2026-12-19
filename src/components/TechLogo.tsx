import azure from '../assets/tech/azure.svg';
import css3 from '../assets/tech/css3.svg';
import html5 from '../assets/tech/html5.svg';
import javascript from '../assets/tech/javascript.svg';
import nginx from '../assets/tech/nginx.svg';
import terraform from '../assets/tech/terraform.svg';

const LOGOS = { azure, css3, html5, javascript, nginx, terraform };

export type TechName = keyof typeof LOGOS;

/** Technology logos from Devicon (MIT), bundled so they also show offline. */
export default function TechLogo({ name, size = 18 }: { name: TechName; size?: number }) {
  return <img src={LOGOS[name]} alt="" className="object-contain shrink-0" style={{ width: size, height: size }} />;
}
