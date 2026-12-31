import { db } from '$lib/db';
import { posts, projectImages, projects } from '$lib/schema';
import { and, desc, eq, ne, or } from 'drizzle-orm';
import { isrConfig } from '$lib/cache';
import { firstParagraph } from '$lib/markdown';
import type { PageServerLoad } from './$types';

export const config = isrConfig;

const WORKSHOP_COUNT = 3;

const coverImage = and(eq(projectImages.projectId, projects.id), eq(projectImages.position, 0));

/**
 * Featured project: the one marked "Feature on home page" in the admin, falling
 * back to the newest non-archived one. The inner join drops projects without a
 * cover image (position 0), since the home page treatment is built around the
 * photo, so a featured project with no cover also falls back.
 *
 * Workshop: the newest woodworking projects with a cover, minus the featured
 * one. One extra row is fetched so there are still enough after dropping it.
 */
export const load: PageServerLoad = async () => {
	const [[featured], [post], woodworking] = await Promise.all([
		db
			.select({
				id: projects.id,
				title: projects.title,
				description: projects.description,
				tags: projects.tags,
				coverImage: projectImages.url,
			})
			.from(projects)
			.innerJoin(projectImages, coverImage)
			.where(or(eq(projects.featured, true), ne(projects.status, 'archived')))
			.orderBy(desc(projects.featured), desc(projects.createdAt))
			.limit(1),
		db
			.select({
				slug: posts.slug,
				title: posts.title,
				summary: posts.summary,
				content: posts.content,
				tags: posts.tags,
				publishedAt: posts.publishedAt,
			})
			.from(posts)
			.where(eq(posts.status, 'published'))
			.orderBy(desc(posts.publishedAt))
			.limit(1),
		db
			.select({ id: projects.id, title: projects.title, coverImage: projectImages.url })
			.from(projects)
			.innerJoin(projectImages, coverImage)
			.where(eq(projects.kind, 'woodworking'))
			.orderBy(desc(projects.createdAt))
			.limit(WORKSHOP_COUNT + 1),
	]);

	return {
		latestPost: post
			? {
					slug: post.slug,
					title: post.title,
					excerpt: firstParagraph(post.content) || post.summary,
					tags: post.tags,
					publishedAt: post.publishedAt?.toISOString() ?? null,
				}
			: null,
		featuredProject: featured
			? { ...featured, description: featured.description.trim().split(/\n\s*\n/)[0] }
			: null,
		workshopProjects: woodworking.filter((p) => p.id !== featured?.id).slice(0, WORKSHOP_COUNT),
	};
};
