import { notFound } from "next/navigation";
import { asText } from "@prismicio/client";
import { SliceZone } from "@prismicio/react";

import { createClient } from "@/prismicio";
import { components } from "@/slices";

export default async function Page({ params }: PageProps<"/[uid]">) {
	const { uid } = await params;
	const client = createClient();
	const page = await client.getByUID("page", uid).catch(() => notFound());

	return <SliceZone slices={page.data.slices} components={components} />;
}

export async function generateMetadata({ params }: PageProps<"/[uid]">) {
	const { uid } = await params;
	const client = createClient();
	const page = await client.getByUID("page", uid).catch(() => notFound());

	return {
		title: page.data.meta_title || asText(page.data.title),
		description: page.data.meta_description,
	};
}

export async function generateStaticParams() {
	const client = createClient();
	const pages = await client.getAllByType("page");

	return pages.map((page) => ({ uid: page.uid }));
}
