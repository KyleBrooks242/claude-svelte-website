<script lang="ts">
	import type { PageData } from './$types';
	import ImageWithSkeleton from '$lib/ImageWithSkeleton.svelte';

	let { data }: { data: PageData } = $props();
	const post = $derived(data.latestPost);
	const featured = $derived(data.featuredProject);
	const workshop = $derived(data.workshopProjects);

	function formatDate(iso: string) {
		return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
	}

	const skills =
	[
		'AWS',
		'TypeScript',
		'Javascript',
		'Python',
		'Node.js',
		'Next.js',
		'Angular',
		'FastAPI',
		'Serverless',
		'Github Actions',
		'PostgreSQL',
		'Terraform',
		'Docker', 
		'MongoDB',
		'DynamoDB',
		'Azure'
	];
	const extraSkills = ['Tight Deadlines', 'Incomplete Requirements', 'Poorly Documented Services', 'Difficult Coworkers'];

	function shuffle<T>(items: T[]): T[] {
		const result = [...items];
		for (let i = result.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[result[i], result[j]] = [result[j], result[i]];
		}
		return result;
	}

	const marqueeSkills = shuffle([...skills, ...extraSkills]);
</script>

<svelte:head><title>Kyle Brooks</title></svelte:head>

{#snippet sectionHead(title: string, href: string, linkText: string)}
	<div class="section-head">
		<h2 class="section-tag">{title}</h2>
		<a {href}>{linkText}</a>
	</div>
{/snippet}

{#snippet tagList(tags: string[])}
	{#if tags.length > 0}
		<div class="tags">
			{#each tags as tag}
				<span class="badge">{tag}</span>
			{/each}
		</div>
	{/if}
{/snippet}

<main class="page">
	<div class="container">

		<!-- Intro -->
		<section class="intro">
			<h1>Hi, I'm Kyle.</h1>
			<p>
				I write software for a living and build cabinets and furniture for fun. This is where I keep track of both.
				<a href="/contact">Get in touch</a>
			</p>
		</section>

		<div class="sections">
			<!-- Latest blog post -->
			{#if post}
				<section>
					{@render sectionHead('Latest blog post', '/blog', 'All posts')}
					<a href="/blog/{post.slug}" class="card-link">
						<article class="card card-body">
							{#if post.publishedAt}
								<time datetime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
							{/if}
							<h3>{post.title}</h3>
							{#if post.excerpt}
								<p class="desc">{post.excerpt}</p>
							{/if}
							{@render tagList(post.tags)}
						</article>
					</a>
				</section>
			{/if}

			<!-- Featured project -->
			{#if featured}
				<section>
					{@render sectionHead('Featured project', '/projects', 'All projects')}
					<a href="/projects/{featured.id}" class="card-link">
						<article class="card featured-card">
							<div class="featured-image">
								<ImageWithSkeleton src={featured.coverImage} alt={featured.title} width={1720} />
							</div>
							<div class="card-body">
								<h3>{featured.title}</h3>
								{#if featured.description}
									<p class="desc">{featured.description}</p>
								{/if}
								{@render tagList(featured.tags)}
							</div>
						</article>
					</a>
				</section>
			{/if}

			<!-- Woodworking -->
			{#if workshop.length > 0}
				<section>
					{@render sectionHead('From the workshop', '/projects', 'All woodworking')}
					<ul class="workshop">
						{#each workshop as project (project.id)}
							<li>
								<a href="/projects/{project.id}">
									<div class="workshop-image">
										<ImageWithSkeleton src={project.coverImage} alt="" width={560} />
									</div>
									{project.title}
								</a>
							</li>
						{/each}
					</ul>
				</section>
			{/if}
		</div>

		<hr class="divider" />

		<!-- Skills -->
		<section style="margin-bottom: 2rem;">
			<h2 class="section-tag" style="margin-bottom: 1rem;">Skills</h2>
			<div class="skill-marquee">
				<div class="skill-track">
					{#each marqueeSkills as skill}
						<span class="badge">{skill}</span>
					{/each}
					{#each marqueeSkills as skill}
						<span class="badge" aria-hidden="true">{skill}</span>
					{/each}
				</div>
			</div>
		</section>

	</div>
</main>

<style>
	.intro {
		margin-bottom: 2.5rem;
	}

	.intro h1 {
		margin-top: 1rem;
		font-size: 1.25rem;
		font-weight: 600;
		line-height: 1.4;
	}

	.intro p {
		max-width: 640px;
		font-size: 1.05rem;
		color: var(--text-muted);
	}

	.intro a {
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, var(--accent) 50%, transparent);
		text-underline-offset: 4px;
	}

	.sections {
		display: flex;
		flex-direction: column;
		gap: 3rem;
	}

	.section-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 0.85rem;
	}

	.section-head .section-tag {
		margin-bottom: 0;
	}

	.section-head a {
		flex-shrink: 0;
		font-size: 0.875rem;
	}

	.card-link {
		display: block;
		color: inherit;
		text-decoration: none;
	}

	.card-link:focus-visible {
		border-radius: var(--radius);
	}

	.card-body {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.5rem;
	}

	.card-body time {
		font-size: 0.8rem;
		color: var(--text-muted);
	}

	.card-body h3 {
		font-size: 1.5rem;
		text-wrap: balance;
	}

	.desc {
		max-width: 680px;
		color: var(--text-muted);
		display: -webkit-box;
		-webkit-line-clamp: 4;
		line-clamp: 4;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.featured-card {
		padding: 0;
		overflow: hidden;
	}

	.featured-image {
		aspect-ratio: 2 / 1;
	}

	/* Screenshots carry their identity in the header, so crop from the bottom. */
	.featured-image :global(img) {
		object-position: top;
	}

	.workshop {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1rem;
		list-style: none;
	}

	.workshop a {
		display: block;
		font-size: 0.875rem;
		font-weight: 500;
		line-height: 1.35;
		color: var(--text);
	}

	.workshop-image {
		aspect-ratio: 4 / 3;
		margin-bottom: 0.5rem;
		border-radius: var(--radius);
		overflow: hidden;
	}

	.skill-marquee {
		overflow: hidden;
		mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
	}

	.skill-track {
		display: flex;
		width: max-content;
		gap: 0.5rem;
		animation: scroll-across 50s linear infinite;
	}

	.skill-track .badge {
		color: var(--accent);
		background: color-mix(in srgb, var(--accent) 12%, transparent);
		border-color: color-mix(in srgb, var(--accent) 35%, transparent);
	}

	@keyframes scroll-across {
		from {
			transform: translateX(0);
		}
		to {
			transform: translateX(calc(-50% - 0.25rem)); /* half the gap, so the loop has no seam */
		}
	}

	/* No scrolling: show every skill once, wrapped. */
	@media (prefers-reduced-motion: reduce) {
		.skill-marquee {
			mask-image: none;
		}

		.skill-track {
			width: auto;
			flex-wrap: wrap;
			animation: none;
		}

		.skill-track [aria-hidden='true'] {
			display: none;
		}
	}
</style>
