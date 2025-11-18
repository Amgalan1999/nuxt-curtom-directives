<template>
  <div>
    <div v-intersect="onIntersect" />

    <button v-ripple>
      Default Ripple
    </button>
  </div>
</template>

<script setup lang="ts">
async function onIntersect(entries: IntersectionObserverEntry[]) {
  if (entries?.at(0)?.isIntersecting) {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
    } finally {
    }
  }
}
</script>
