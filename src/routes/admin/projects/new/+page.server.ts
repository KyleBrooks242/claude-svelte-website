import { db } from '$lib/db';
import { projects } from '$lib/schema';
import { eq } from 'drizzle-orm';
import { fail, redirect } from '@sveltejs/kit';
import { revalidateCachedPages } from '$lib/cache';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, fetch, url }) => {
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

		const insertProject = db
			.insert(projects)
			.values({ kind, title, description, tags, github, demo, status, featured })
			.returning({ id: projects.id });

		// Only one project is featured at a time; batch runs both in one transaction.
		const [inserted] = featured
			? (
					await db.batch([
						db.update(projects).set({ featured: false }).where(eq(projects.featured, true)),
						insertProject,
					])
				)[1]
			: await insertProject;

		await revalidateCachedPages(url.origin, fetch);

		redirect(303, `/admin/projects/${inserted.id}/edit`);
	},
};
