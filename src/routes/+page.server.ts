import { db } from '$lib/db';
import { projectImages, projects } from '$lib/schema';
import { and, desc, eq, ne } from 'drizzle-orm';
import { isrConfig } from '$lib/cache';
import type { PageServerLoad } from './$types';

export const config = isrConfig;

/**
 * The featured project is the newest non-archived one with a cover image
 * (position 0). The inner join drops projects without a cover, since the home
 * page treatment is built around the photo.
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
		.where(ne(projects.status, 'archived'))
		.orderBy(desc(projects.createdAt))
		.limit(1);

	return { featuredProject: featuredProject ?? null };
};
