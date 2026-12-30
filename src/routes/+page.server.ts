import { db } from '$lib/db';
import { projectImages, projects } from '$lib/schema';
import { and, desc, eq, ne, or } from 'drizzle-orm';
import { isrConfig } from '$lib/cache';
import type { PageServerLoad } from './$types';

export const config = isrConfig;

/**
 * Shows the project marked "Feature on home page" in the admin, falling back to
 * the newest non-archived one. The inner join drops projects without a cover
 * image (position 0), since the home page treatment is built around the photo,
 * so a featured project with no cover also falls back.
 */
export const load: PageServerLoad = async () => {
	const [featuredProject] = await db
		.select({
			id: projects.id,
			title: projects.title,
			description: projects.description,
			tags: projects.tags,
			coverImage: projectImages.url,
		})
		.from(projects)
		.innerJoin(
			projectImages,
			and(eq(projectImages.projectId, projects.id), eq(projectImages.position, 0)),
		)
		.where(or(eq(projects.featured, true), ne(projects.status, 'archived')))
		.orderBy(desc(projects.featured), desc(projects.createdAt))
		.limit(1);

	return { featuredProject: featuredProject ?? null };
};
