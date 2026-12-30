<script lang="ts">
	import type { PageData } from './$types';
	import ImageWithSkeleton from '$lib/ImageWithSkeleton.svelte';
	import IconArrowRight from '~icons/teenyicons/arrow-right-outline';

	let { data }: { data: PageData } = $props();
	const featured = $derived(data.featuredProject);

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

<main class="page">
	<div class="container">

		<!-- Hero -->
		<section style="padding: 0 0 4rem;">
			<p class="section-tag">Introduction</p>
			<h1 style="font-size: clamp(1.65rem, 4vw, 2.25rem); max-width: 560px; margin-bottom: 1rem; text-wrap: balance;">
				Hello and welcome!
			</h1>
			<p style="font-size: 1.05rem; color: var(--text-muted); max-width: 520px; margin-bottom: 2rem;">
				I created this page to showcase some of the various software and woodworking projects I've completed so far and inspire me to keep building.
			</p>
			<div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
				<a href="/projects" class="btn">View Projects</a>
				<a href="/contact" class="btn btn-outline">Get in touch</a>
			</div>
		</section>

		<hr class="divider" />
		
		<!-- Featured project -->
		{#if featured}
			<section>
				<p class="section-tag">Featured project</p>
				<a href="/projects/{featured.id}" class="featured-link">
					<article class="card featured-card">
						<div class="featured-image">
							<ImageWithSkeleton src={featured.coverImage} alt={featured.title} width={900} />
						</div>
						<div class="featured-body">
							<h2 class="featured-title">{featured.title}</h2>
							{#if featured.description}
								<p class="featured-desc">{featured.description}</p>
							{/if}
							{#if featured.tags.length > 0}
								<div class="featured-tags">
									{#each featured.tags as tag}
										<span class="badge">{tag}</span>
									{/each}
								</div>
							{/if}
							<span class="featured-cta">View project <span class="arrow"><IconArrowRight width="0.85em" height="0.85em" /></span></span>
						</div>
					</article>
				</a>
			</section>

			<hr class="divider" />
		{/if}

		<!-- Recent posts teaser -->
		<section>
			<p class="section-tag">Writing</p>
			<p style="color:var(--text-muted); margin-bottom: 1.25rem;">
				I may write something from time to time
			</p>
			<a href="/blog" class="btn btn-outline">Read posts <IconArrowRight width="0.85em" height="0.85em" /></a>
		</section>

		<hr class="divider" />
		
		<!--Workout Teaser-->
		<section>
			<p class="section-tag">Exercise</p>
			<p style="color:var(--text-muted); margin-bottom: 1.25rem;">
				Workout info and other metrics
			</p>
			<a href="/exercise" class="btn btn-outline">See my latest stats <IconArrowRight width="0.85em" height="0.85em" /></a>
		</section>

		<hr class="divider" />
		
		<!-- Skills -->
		<section style="margin-bottom: 4rem;">
			<p class="section-tag">Skills</p>
			<p style="color:var(--text-muted); margin-bottom: 1.25rem;">
				What I work with
			</p>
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
	.featured-link {
		display: block;
		margin-top: 1rem;
		color: inherit;
		text-decoration: none;
	}

	.featured-link:focus-visible {
		border-radius: var(--radius);
	}

	.featured-card {
		display: grid;
		grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
		padding: 0;
		overflow: hidden;
	}

	.featured-image {
		min-height: 300px;
	}

	.featured-body {
		display: flex;
		flex-direction: column;
		padding: 1.5rem;
	}

	.featured-title {
		font-size: 1.4rem;
		margin-bottom: 0.75rem;
	}

	.featured-desc {
		color: var(--text-muted);
		font-size: 0.95rem;
		margin-bottom: 1.25rem;
		display: -webkit-box;
		-webkit-line-clamp: 5;
		line-clamp: 5;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.featured-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 1.25rem;
	}

	.featured-cta {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		margin-top: auto;
		font-size: 0.9rem;
		font-weight: 500;
		color: var(--accent);
	}

	.featured-cta .arrow {
		display: inline-flex;
		transition: transform 0.2s;
	}

	.featured-link:hover .arrow,
	.featured-link:focus-visible .arrow {
		transform: translateX(3px);
	}

	@media (max-width: 640px) {
		.featured-card {
			grid-template-columns: minmax(0, 1fr);
		}

		.featured-image {
			min-height: 0;
			aspect-ratio: 16 / 10;
		}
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
			transform: translateX(-50%);
		}
	}
</style>
