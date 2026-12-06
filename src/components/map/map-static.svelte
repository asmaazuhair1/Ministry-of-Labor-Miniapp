<script lang="ts">
    import AppIcon from "@/components/app-icon.svelte";
    import { project, tilesFor } from "./geo";

    /** Small read-only map centred on a pin; opens the place in a maps app on tap. */
    interface Props {
        lat: number;
        lng: number;
        zoom?: number;
        height?: number;
    }
    const { lat, lng, zoom = 15, height = 150 }: Props = $props();

    let width = $state(0);
    const center = $derived(project(lat, lng, zoom));
    const tiles = $derived(
        width ? tilesFor({ x: center.x - width / 2, y: center.y - height / 2 }, width, height, zoom) : [],
    );
    const href = $derived(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`);
</script>

<a
    {href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="فتح الموقع على الخريطة"
    class="relative block overflow-hidden rounded-frame border border-outline-variant bg-surface-container-high"
    style="height:{height}px"
    bind:clientWidth={width}
    dir="ltr"
>
    {#each tiles as tile (tile.key)}
        <img
            src={tile.url}
            alt=""
            loading="lazy"
            draggable="false"
            class="pointer-events-none absolute h-64 w-64 max-w-none"
            style="left:{tile.left}px;top:{tile.top}px"
        />
    {/each}
    <span class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full text-primary drop-shadow">
        <AppIcon name="map-pin" size={34} weight="fill" />
    </span>
    <span class="absolute bottom-0 right-0 bg-surface-container/80 px-1.5 text-[10px] text-on-surface-variant"
        >© OpenStreetMap</span
    >
</a>
