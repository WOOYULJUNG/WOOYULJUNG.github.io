---
layout: default
permalink: /blog/
title: Blog
nav: true
nav_order: 2
pagination:
  enabled: true
  collection: posts
  permalink: /page/:num/
  per_page: 9
  sort_field: date
  sort_reverse: true
  trail:
    before: 1
    after: 3
---

<div class="post">
  <header class="post-header">
    <h1 class="post-title">{{ page.title }}</h1>
    <p class="post-description">Notes on neural dynamics, attractors, and learning.</p>
  </header>

  {% if page.pagination.enabled %}
    {% assign postlist = paginator.posts %}
  {% else %}
    {% assign postlist = site.posts %}
  {% endif %}

  <div class="blog-cards">
    {% for post in postlist %}
      {% assign cut_count = post.cuts | size %}
      {% assign card_visual = post.cover | default: post.thumbnail %}
      {% assign card_sketch = post.cover_sketch | default: '' %}
      {% if card_visual == blank and card_sketch == '' and cut_count > 0 %}
        {% if post.cuts[0].sketch %}
          {% assign card_sketch = post.cuts[0].sketch %}
        {% elsif post.cuts[0].visual %}
          {% assign card_visual = post.cuts[0].visual %}
        {% endif %}
      {% endif %}

      <article class="blog-card">
        <div class="blog-card__book">
          <span class="blog-card__backcover" aria-hidden="true"></span>
          <span class="blog-card__page blog-card__page--5" data-page="5" aria-hidden="true"></span>
          <span class="blog-card__page blog-card__page--4" data-page="4" aria-hidden="true"></span>
          <span class="blog-card__page blog-card__page--3" data-page="3" aria-hidden="true"></span>
          <span class="blog-card__page blog-card__page--2" data-page="2" aria-hidden="true"></span>
          <span class="blog-card__page blog-card__page--1" data-page="1" aria-hidden="true"></span>
          <div class="blog-card__cover">
            <div class="blog-card__content">
              {% if card_sketch != '' %}
                <div class="blog-card__sketch">
                  <canvas data-sketch="{{ card_sketch }}" aria-hidden="true"></canvas>
                </div>
              {% elsif card_visual %}
                <figure class="blog-card__figure">
                  <img src="{{ card_visual | relative_url }}" alt="{{ post.title | escape }}" loading="lazy">
                </figure>
              {% endif %}
              <div class="blog-card__body">
                <p class="blog-card__meta">
                  {{ post.date | date: '%B %Y' }}{% if cut_count > 0 %} &middot; {{ cut_count }} pages{% endif %}
                </p>
                <h2 class="blog-card__title">{{ post.title }}</h2>
                {% if post.description %}
                  <p class="blog-card__desc">{{ post.description }}</p>
                {% endif %}
              </div>
              <div class="blog-card__footer">
                <span>{{ site.first_name }} {{ site.last_name }}</span>
                {% if cut_count > 0 %}
                  <span class="blog-card__touch-modes">
                    <a href="{{ post.url | relative_url }}">Book</a>
                    <span class="blog-card__sep" aria-hidden="true">|</span>
                    <a href="{{ post.url | relative_url }}?view=scroll">Scroll</a>
                  </span>
                {% endif %}
              </div>
            </div>
          </div>
        </div>

        <div class="blog-card__overlay">
          <a class="blog-card__backdrop" href="{{ post.url | relative_url }}" aria-label="Open {{ post.title | escape }} in Book view"></a>
          {% if cut_count > 0 %}
            <div class="blog-card__choices">
              <a class="blog-card__choice" href="{{ post.url | relative_url }}">Book</a>
              <span class="blog-card__choice-sep" aria-hidden="true">|</span>
              <a class="blog-card__choice" href="{{ post.url | relative_url }}?view=scroll">Scroll</a>
            </div>
          {% else %}
            <a class="blog-card__choice" href="{{ post.url | relative_url }}">Read</a>
          {% endif %}
        </div>
      </article>
    {% endfor %}
  </div>

  {% if page.pagination.enabled %}
    {% include pagination.liquid %}
  {% endif %}
</div>

<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js" defer></script>
<script src="{{ '/assets/js/cut-sketches.js' | relative_url | bust_file_cache }}" defer></script>
<script src="{{ '/assets/js/blog-shelf.js' | relative_url | bust_file_cache }}" defer></script>
