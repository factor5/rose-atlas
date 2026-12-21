<script lang="ts">
  import EmptyState from '../components/EmptyState.svelte';
  import { t } from '../lib/i18n';
</script>

<h1>{t('discover.title')}</h1>
<EmptyState text={t('discover.empty')} />
