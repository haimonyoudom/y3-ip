<script setup lang="ts">
import { useRouter } from "vue-router";
import type { BookSummary } from "../types";
import { RouterLink } from "vue-router";

defineProps<{ book: BookSummary }>();
</script>

<template>
  <!-- TODO D6: a <div> with @click works with a mouse only. Change <div> to <article>
       and remove its @click, then put <RouterLink :to="`/books/${book.id}`"> ... </RouterLink>
       around the title text. In the script, replace the useRouter lines with
       import { RouterLink } from "vue-router"; -->
  <article class="card">
    <!-- TODO C2: add loading="lazy" width="120" height="180" -->
    <!-- TODO D2: add alt="" (the title is right next to the picture) -->
    <img :src="book.coverUrl" class="cover" loading="lazy" width="120" height="180" alt="{{ book.title }}" />
    <div class="card-body">
      <!-- TODO D5: the page's h1 is "Find a book". Which level should the card titles be? -->
      <h2 class="card-title">{{ book.title }}</h2>
       <RouterLink :to="`/books/${book.id}`">{{ book.title }}</RouterLink>
      <p class="muted">{{ book.author.name }} · {{ book.year }}</p>
      <p class="tag">{{ book.genre }}</p>
    </div>
  </article>
</template>
