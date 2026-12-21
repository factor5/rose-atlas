<script lang="ts">
  import EmptyState from '../components/EmptyState.svelte';
  import { t } from '../lib/i18n';
</script>

<h1>{t('guides.title')}</h1>
<EmptyState text={t('guides.empty')} />
