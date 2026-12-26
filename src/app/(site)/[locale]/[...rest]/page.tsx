import { notFound } from "next/navigation";

/** Any address no other route matches, shown inside the site layout. */
export default function Unknown() {
  notFound();
}
