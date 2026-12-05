<script setup lang="ts">
/**
 * Dose icon set — one 24px grid, 1.7 stroke, round caps, square-cut forms.
 * Rendered once app-wide; every screen references a symbol by id.
 */
</script>

<template>
  <svg class="icon-sprite" aria-hidden="true" focusable="false">
    <!-- identity -->
    <symbol id="i-leaf" viewBox="0 0 24 24">
      <path d="M20 4c0 8-4.2 12-9 12a5 5 0 0 1-5-5C6 6.4 12.4 4 20 4Z" />
      <path d="M4 20c1.6-4.4 4.6-7.4 9-9" />
    </symbol>
    <symbol id="i-box" viewBox="0 0 24 24">
      <rect x="3.25" y="6.75" width="17.5" height="13.5" rx="2.5" />
      <path d="M3.25 11.25h17.5" />
      <path d="M12 14v4M10 16h4" />
    </symbol>
    <symbol id="i-grid" viewBox="0 0 24 24">
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </symbol>
    <symbol id="i-headset" viewBox="0 0 24 24">
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="2.75" y="13.5" width="4.5" height="6.5" rx="2" />
      <rect x="16.75" y="13.5" width="4.5" height="6.5" rx="2" />
      <path d="M19 20a3 3 0 0 1-3 3h-2" />
    </symbol>
    <symbol id="i-hash" viewBox="0 0 24 24">
      <path d="M9.5 3.5 7.5 20.5M16.5 3.5l-2 17" />
      <path d="M4 8.5h16.5M3.5 15.5H20" />
    </symbol>
    <symbol id="i-store" viewBox="0 0 24 24">
      <path d="M3.5 9.5V20h17V9.5" />
      <path d="M2.5 9.5 5 4h14l2.5 5.5a3 3 0 0 1-5 2 3 3 0 0 1-4.5 0 3 3 0 0 1-4.5 0 3 3 0 0 1-5-2Z" />
      <path d="M9.5 20v-5.5h5V20" />
    </symbol>
    <symbol id="i-id" viewBox="0 0 24 24">
      <rect x="2.75" y="5.25" width="18.5" height="13.5" rx="2.5" />
      <circle cx="8.5" cy="11" r="2" />
      <path d="M5.5 16c.4-1.6 1.6-2.5 3-2.5s2.6.9 3 2.5" />
      <path d="M14.5 10.5h4M14.5 14h3" />
    </symbol>
    <symbol id="i-users" viewBox="0 0 24 24">
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.5 19.5c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5" />
      <path d="M16 5.8a3 3 0 0 1 0 5.4" />
      <path d="M17.5 14.4c2 .7 3.5 2.6 3.5 5.1" />
    </symbol>

    <!-- actions -->
    <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></symbol>
    <symbol id="i-search" viewBox="0 0 24 24">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 4.5 4.5" />
    </symbol>
    <symbol id="i-refresh" viewBox="0 0 24 24">
      <path d="M20 12a8 8 0 1 1-2.4-5.7" />
      <path d="M20 4v4.5h-4.5" />
    </symbol>
    <symbol id="i-check" viewBox="0 0 24 24"><path d="m4.5 12.5 5 5 10-11" /></symbol>
    <symbol id="i-save" viewBox="0 0 24 24">
      <path d="M4.5 4.5h11l4 4v11h-15Z" />
      <path d="M8 4.5v5h7v-5M8 19.5V14h8v5.5" />
    </symbol>
    <symbol id="i-edit" viewBox="0 0 24 24">
      <path d="M4 20h4l10-10-4-4L4 16Z" />
      <path d="m13.5 6.5 4 4" />
    </symbol>
    <symbol id="i-trash" viewBox="0 0 24 24">
      <path d="M4 7h16M9.5 4h5M6 7l1 13h10l1-13" />
      <path d="M10 11v5.5M14 11v5.5" />
    </symbol>
    <symbol id="i-filter" viewBox="0 0 24 24">
      <path d="M4 6.5h16M7 12h10M10 17.5h4" />
    </symbol>
    <symbol id="i-more" viewBox="0 0 24 24">
      <circle cx="5.5" cy="12" r="1.1" /><circle cx="12" cy="12" r="1.1" /><circle cx="18.5" cy="12" r="1.1" />
    </symbol>
    <symbol id="i-x" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></symbol>
    <symbol id="i-image" viewBox="0 0 24 24">
      <rect x="3.25" y="4.75" width="17.5" height="14.5" rx="2.5" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5" />
    </symbol>
    <symbol id="i-upload" viewBox="0 0 24 24">
      <path d="M12 16V4.5M8 8.5 12 4.5l4 4" />
      <path d="M4.5 15v3.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V15" />
    </symbol>
    <symbol id="i-arrow-right" viewBox="0 0 24 24"><path d="M4.5 12h15M14 6.5l5.5 5.5L14 17.5" /></symbol>
    <symbol id="i-chevron-down" viewBox="0 0 24 24"><path d="m6 9.5 6 6 6-6" /></symbol>
    <symbol id="i-chevron-left" viewBox="0 0 24 24"><path d="m14.5 6-6 6 6 6" /></symbol>
    <symbol id="i-chevron-right" viewBox="0 0 24 24"><path d="m9.5 6 6 6-6 6" /></symbol>
    <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10" /></symbol>
    <symbol id="i-panel" viewBox="0 0 24 24">
      <rect x="3.25" y="4.25" width="17.5" height="15.5" rx="2.5" />
      <path d="M9.5 4.25v15.5" />
      <path d="m15.5 9.5-2.5 2.5 2.5 2.5" />
    </symbol>
    <symbol id="i-panel-open" viewBox="0 0 24 24">
      <rect x="3.25" y="4.25" width="17.5" height="15.5" rx="2.5" />
      <path d="M9.5 4.25v15.5" />
      <path d="m13.5 9.5 2.5 2.5-2.5 2.5" />
    </symbol>

    <!-- shell -->
    <symbol id="i-user" viewBox="0 0 24 24">
      <circle cx="12" cy="8.25" r="3.4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </symbol>
    <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" /></symbol>
    <symbol id="i-sun" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2m0 15v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2.5 12h2m15 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </symbol>
    <symbol id="i-logout" viewBox="0 0 24 24">
      <path d="M10 4.5H6.5A2 2 0 0 0 4.5 6.5v11a2 2 0 0 0 2 2H10" />
      <path d="m14 8 4 4-4 4M18 12H9.5" />
    </symbol>
    <symbol id="i-clock" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </symbol>
    <symbol id="i-lock" viewBox="0 0 24 24">
      <rect x="4.75" y="10.25" width="14.5" height="9.5" rx="2.5" />
      <path d="M8 10.25V7.5a4 4 0 0 1 8 0v2.75" />
      <path d="M12 14v2.5" />
    </symbol>
    <symbol id="i-shield" viewBox="0 0 24 24">
      <path d="M12 3.5 20 6v6c0 4.4-3.4 7.6-8 8.5-4.6-.9-8-4.1-8-8.5V6Z" />
      <path d="m8.5 12 2.5 2.5 4.5-4.5" />
    </symbol>
    <symbol id="i-prescription" viewBox="0 0 24 24">
      <path d="M6 3.5h12v17H6z" />
      <path d="M9.5 7.5h5M12 7.5V17" />
      <path d="M9.5 12.5H12" />
    </symbol>
    <symbol id="i-truck" viewBox="0 0 24 24">
      <path d="M2.75 6.5h10.5v9.5H2.75z" />
      <path d="M13.25 10h4l3.5 3.5v2.5h-7.5" />
      <circle cx="6.5" cy="18" r="1.8" /><circle cx="17" cy="18" r="1.8" />
    </symbol>
    <symbol id="i-thermometer" viewBox="0 0 24 24">
      <path d="M10 14.5V5.5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0Z" />
      <path d="M12 9.5v6" />
    </symbol>
    <symbol id="i-calendar" viewBox="0 0 24 24">
      <rect x="3.75" y="5.25" width="16.5" height="15" rx="2.5" />
      <path d="M3.75 9.75h16.5M8 3.5v3.5M16 3.5v3.5" />
    </symbol>
  </svg>
</template>

<style scoped>
.icon-sprite {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}
</style>
