<script lang="ts">
  import Credits from './Credits.svelte';
  import PlaceSheet from '../components/PlaceSheet.svelte';
  import SignInButton from '../components/SignInButton.svelte';
  import { t } from '../lib/i18n';
  import { prompts } from '../lib/prompts.svelte';
  import { CREDITS_HASH } from '../lib/tabs';
  import { formatDate, localDate } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';
  import { userPhotos } from '../lib/user/photos.svelte';
  import { session } from '../lib/user/session.svelte';
  import { placeLabel, shiftKey } from '../lib/user/settings';
  import { THEME_CHOICES, loadThemeChoice, saveThemeChoice, type ThemeChoice } from '../lib/theme';

  let { path }: { path: string[] } = $props();

  let choice: ThemeChoice = $state(loadThemeChoice());
  let placeOpen = $state(false);
  let placeSection: HTMLElement | undefined = $state();

  // `#/profile/place`, from the calendar's line about its place, brings „Място“ into view.
  $effect(() => {
    if (path[0] === 'place') placeSection?.scrollIntoView({ block: 'center' });
  });

  /** "Изход": photos not uploaded yet would be lost, so that asks first. */
  async function signOut() {
    if (userPhotos.waitingCount && !(await prompts.confirm(t('account.signOutWaiting'), t('account.signOutYes')))) return;
    await session.signOut();
  }

  let backupInput: HTMLInputElement | undefined = $state();
  let restoring = $state(false);

  /** "Изтегли копие": the file is made from the data on the device, so this works offline too. */
  async function downloadBackup() {
    const file = await userLists.exportBackup();
    if (!file) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([file.text], { type: 'application/json' }));
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href));
  }

  /** "Възстанови от копие": checks the picked file, asks, then replaces all her data with the backup's. */
  async function restoreBackup() {
    const file = backupInput?.files?.[0];
    if (backupInput) backupInput.value = '';
    if (!file) return;
    const backup = await userLists.readBackup(await file.text().catch(() => ''));
    if (!backup) return prompts.showToast(t('backup.notBackup'));
    if (!navigator.onLine) return prompts.showToast(t('account.offline'));
    // "22 декември 2026 г." ends a sentence in the question, whose own full stop would make two.
    const date = formatDate(localDate(new Date(backup.exportedAt))).replace(/\.$/, '');
    if (!(await prompts.confirm(t('backup.confirm', { date }), t('backup.replace')))) return;
    restoring = true;
    const result = await userLists.restoreBackup(backup);
    restoring = false;
    if (result) prompts.showToast(t(result === 'restored' ? 'backup.restored' : 'account.offline'));
  }

  function pick(next: ThemeChoice) {
    choice = next;
    saveThemeChoice(next);
  }
</script>

{#if path[0] === 'credits'}
<Credits />
{:else}
<h1>{t('profile.title')}</h1>

{#if session.status === 'signed-in' && session.account}
<section aria-labelledby="account-heading">
  <h2 id="account-heading">{t('account.signedIn')}</h2>
  <div class="account">
    {#if session.account.photoUrl}
      <img src={session.account.photoUrl} alt={t('account.photo')} width="48" height="48" referrerpolicy="no-referrer" />
    {:else}
      <span class="initial" aria-hidden="true">{session.account.name.slice(0, 1).toUpperCase()}</span>
    {/if}
    <div>
      <p class="name">{session.account.name}</p>
      <p class="hint">{session.account.email}</p>
    </div>
  </div>
  <button type="button" class="outline" onclick={signOut} disabled={session.busy}>{t('account.signOut')}</button>
</section>

<section aria-labelledby="backup-heading">
  <h2 id="backup-heading">{t('backup.title')}</h2>
  <div class="buttons">
    <button type="button" class="outline" onclick={downloadBackup}>{t('backup.export')}</button>
    <button type="button" class="outline" onclick={() => backupInput?.click()} disabled={restoring}>{t('backup.import')}</button>
  </div>
  <input type="file" accept=".json,application/json" hidden bind:this={backupInput} onchange={restoreBackup} aria-label={t('backup.import')} />
</section>
{:else if session.status !== 'unavailable'}
<section aria-labelledby="account-heading">
  <h2 id="account-heading">{t('account.heading')}</h2>
  <p class="hint">{t('account.hint')}</p>
  <div><SignInButton /></div>
</section>
{/if}

<section aria-labelledby="place-heading" bind:this={placeSection}>
  <h2 id="place-heading">{t('place.title')}</h2>
  {#if session.status === 'signed-in'}
    <button type="button" class="row place" onclick={() => (placeOpen = true)}>
      <span class="place-text"><span>{placeLabel(userLists.settings.place)}</span><span class="hint">{t(shiftKey(userLists.settings.calendarShift))}</span></span>
      <span aria-hidden="true">›</span>
    </button>
  {:else}
    <div class="row place">
      <span class="place-text"><span>{placeLabel(userLists.settings.place)}</span><span class="hint">{t(shiftKey(userLists.settings.calendarShift))}</span></span>
    </div>
    {#if session.status !== 'unavailable'}
      <p class="hint">{t('place.signedOut')}</p>
      <div><SignInButton second label={t('place.signIn')} /></div>
    {/if}
  {/if}
</section>
{#if placeOpen}<PlaceSheet onclose={() => (placeOpen = false)} />{/if}

<section aria-labelledby="theme-heading">
  <h2 id="theme-heading">{t('profile.theme')}</h2>
  <div class="segmented" role="radiogroup" aria-labelledby="theme-heading">
    {#each THEME_CHOICES as option (option)}
      <button type="button" role="radio" aria-checked={choice === option} onclick={() => pick(option)}>
        {t(`profile.theme.${option}`)}
      </button>
    {/each}
  </div>
  <p class="hint">{t('profile.theme.hint')}</p>
</section>

<section aria-labelledby="about-heading">
  <h2 id="about-heading">{t('profile.about')}</h2>
  <a class="row" href={CREDITS_HASH}>{t('profile.credits')}<span aria-hidden="true">›</span></a>
  <p class="hint">{t('profile.version', { version: __APP_VERSION__ })}</p>
</section>
{/if}

<style>
  section {
    margin-top: 28px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  h2 {
    font-size: 24px;
    font-weight: 500;
  }

  .segmented {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    padding: 4px;
    gap: 4px;
    border-radius: 999px;
    background: var(--surface);
    border: 1px solid var(--line);
  }

  .segmented button {
    min-height: 40px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
  }

  .segmented button[aria-checked='true'] {
    background: var(--primary);
    color: var(--on-primary);
  }

  .row {
    display: flex;
    align-items: center;
    min-height: var(--touch);
    padding: 0 16px;
    border-radius: var(--radius-card);
    background: var(--surface);
    border: 1px solid var(--line);
    color: var(--text);
    text-decoration: none;
    font-weight: 500;
  }

  .row > span[aria-hidden] {
    margin-left: auto;
    color: var(--muted);
    font-size: 22px;
  }

  .place {
    width: 100%;
    padding: 8px 16px;
    font: inherit;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
  }

  div.place {
    cursor: default;
  }

  .place-text {
    display: grid;
    gap: 2px;
  }

  .account {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .account img,
  .initial {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    flex: none;
  }

  .initial {
    display: grid;
    place-items: center;
    background: var(--primary);
    color: var(--on-primary);
    font-weight: 600;
    font-size: 20px;
  }

  .account p {
    margin: 0;
  }

  .name {
    font-weight: 600;
  }

  .outline {
    align-self: flex-start;
    min-height: var(--touch);
    padding: 0 24px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--text);
    font-weight: 500;
    cursor: pointer;
  }

  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .hint {
    margin: 0;
    color: var(--muted);
    font-size: 14px;
  }
</style>
