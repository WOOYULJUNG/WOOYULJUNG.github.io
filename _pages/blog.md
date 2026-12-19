---
layout: default
permalink: /blog/
title: Blog
nav: true
nav_order: 3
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

      <a class="blog-card" href="{{ post.url | relative_url }}">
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
          <span class="blog-card__read">Open &rarr;</span>
        </div>
      </a>
    {% endfor %}
  </div>

  {% if page.pagination.enabled %}
    {% include pagination.liquid %}
  {% endif %}
</div>

<script src="{{ '/assets/js/cut-sketches.js' | relative_url | bust_file_cache }}" defer></script>
