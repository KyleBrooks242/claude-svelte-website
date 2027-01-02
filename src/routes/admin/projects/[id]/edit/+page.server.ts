import { db } from '$lib/db';
import { projectImages, projects } from '$lib/schema';
import { and, asc, eq, max, ne } from 'drizzle-orm';
import { error, fail, redirect } from '@sveltejs/kit';
import { revalidateCachedPages, revalidatePath } from '$lib/cache';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const [project] = await db.select().from(projects).where(eq(projects.id, params.id)).limit(1);
	if (!project) throw error(404, 'Project not found');

	const images = await db
		.select()
		.from(projectImages)
		.where(eq(projectImages.projectId, params.id))
		.orderBy(asc(projectImages.position));

	return {
		project: {
			...project,
			createdAt: project.createdAt.toISOString(),
			updatedAt: project.updatedAt.toISOString(),
		},
		images,
	};
};

export const actions: Actions = {
	update: async ({ request, params, fetch, url }) => {
		const data = await request.formData();
		const kind = ((data.get('kind') as string) ?? 'software') as 'software' | 'woodworking';
		const title = (data.get('title') as string)?.trim();
		const description = (data.get('description') as string)?.trim() ?? '';
		const tagsRaw = (data.get('tags') as string)?.trim() ?? '';
		const github = (data.get('github') as string)?.trim() || null;
		const demo = (data.get('demo') as string)?.trim() || null;
		const status = ((data.get('status') as string) ?? 'wip') as 'live' | 'wip' | 'archived' | 'complete';
		const featured = data.get('featured') === 'on';

		const errors: Record<string, string> = {};
		if (!title) errors.title = 'Title is required';
		if (Object.keys(errors).length) {
			return fail(422, { errors, kind, title, description, tagsRaw, github, demo, status, featured });
		}

		const tags = tagsRaw ? tagsRaw.split(',').map((t) => t.trim()).filter(Boolean) : [];

		const updateProject = db
			.update(projects)
			.set({ kind, title, description, tags, github, demo, status, featured, updatedAt: new Date() })
			.where(eq(projects.id, params.id));

		if (featured) {
			// Only one project is featured at a time; batch runs both in one transaction.
			await db.batch([
				db
					.update(projects)
					.set({ featured: false })
					.where(and(eq(projects.featured, true), ne(projects.id, params.id))),
				updateProject,
			]);
		} else {
			await updateProject;
		}

		await revalidateCachedPages(url.origin, fetch);

		redirect(303, '/admin/projects');
	},

	addImage: async ({ request, params, fetch, url }) => {
		const data = await request.formData();
		const imageUrl = (data.get('url') as string)?.trim();
		const caption = (data.get('caption') as string)?.trim() ?? '';
		if (!imageUrl) return fail(422, { imageError: 'URL is required' });

		const [{ maxPos }] = await db
			.select({ maxPos: max(projectImages.position) })
			.from(projectImages)
			.where(eq(projectImages.projectId, params.id));

		await db.insert(projectImages).values({
			projectId: params.id,
			url: imageUrl,
			caption,
			position: (maxPos ?? -1) + 1,
		});

		await revalidatePath(url.origin, `/projects/${params.id}`, fetch);
		// The cover image may have changed, and home's featured project shows it.
		await revalidatePath(url.origin, '/', fetch);
	},

	updateCaption: async ({ request, params, fetch, url }) => {
		const data = await request.formData();
		const imageId = data.get('imageId') as string;
		const caption = (data.get('caption') as string)?.trim() ?? '';
		if (!imageId) return fail(400, { imageError: 'Missing image id' });

		await db
			.update(projectImages)
			.set({ caption })
			.where(and(eq(projectImages.id, imageId), eq(projectImages.projectId, params.id)));

		await revalidatePath(url.origin, `/projects/${params.id}`, fetch);
	},

	setCover: async ({ request, params, fetch, url }) => {
		const data = await request.formData();
		const imageId = data.get('imageId') as string;
		if (!imageId) return fail(400, { imageError: 'Missing image id' });

		const [target] = await db
			.select()
			.from(projectImages)
			.where(and(eq(projectImages.id, imageId), eq(projectImages.projectId, params.id)));
		if (!target) return fail(404, { imageError: 'Image not found' });
		if (target.position === 0) return;

		const [currentCover] = await db
			.select()
			.from(projectImages)
			.where(and(eq(projectImages.projectId, params.id), eq(projectImages.position, 0)));

		if (currentCover) {
			await db.update(projectImages).set({ position: target.position }).where(eq(projectImages.id, currentCover.id));
		}

		await db.update(projectImages).set({ position: 0 }).where(eq(projectImages.id, target.id));

		await revalidatePath(url.origin, `/projects/${params.id}`, fetch);
		// The cover image may have changed, and home's featured project shows it.
		await revalidatePath(url.origin, '/', fetch);
	},

	removeImage: async ({ request, params, fetch, url }) => {
		const data = await request.formData();
		const imageId = data.get('imageId') as string;
		if (!imageId) return fail(400, { imageError: 'Missing image id' });

		await db
			.delete(projectImages)
			.where(and(eq(projectImages.id, imageId), eq(projectImages.projectId, params.id)));

		await revalidatePath(url.origin, `/projects/${params.id}`, fetch);
		// The cover image may have changed, and home's featured project shows it.
		await revalidatePath(url.origin, '/', fetch);
	},

	delete: async ({ params, fetch, url }) => {
		await db.delete(projects).where(eq(projects.id, params.id));

		await revalidateCachedPages(url.origin, fetch);
		await revalidatePath(url.origin, `/projects/${params.id}`, fetch);
		redirect(303, '/admin/projects');
	},
};
