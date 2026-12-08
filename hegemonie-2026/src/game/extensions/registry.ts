import type { ExtensionPack, ExtensionTargets } from '../../types/game';

/**
 * Registre d'extensions modulaire :
 * Permet d'ajouter de nouveaux paquets de cartes de décision, dépêches urgentes,
 * crises mondiales ou défis scénarisés sans modifier les modules cœur du moteur.
 */
class ExtensionRegistry {
  private readonly packs = new Map<string, ExtensionPack>();
  private applied = false;

  public register(pack: ExtensionPack): void {
    if (this.applied) {
      console.warn(
        `[ExtensionRegistry] Le pack "${pack.id}" a été enregistré après le verrouillage des données statiques.`
      );
      return;
    }
    this.packs.set(pack.id, pack);
  }

  public list(): ExtensionPack[] {
    return Array.from(this.packs.values());
  }

  public applyToTargets(targets: ExtensionTargets): void {
    if (this.applied) return;
    for (const pack of this.packs.values()) {
      if (pack.decisionCards?.length) {
        targets.decisionCards.push(...pack.decisionCards);
      }
      if (pack.urgentDispatches?.length) {
        targets.urgentDispatches.push(...pack.urgentDispatches);
      }
      if (pack.worldCrises?.length) {
        targets.worldCrises.push(...pack.worldCrises);
      }
      if (pack.challenges?.length) {
        targets.challenges.push(...pack.challenges);
      }
    }
    this.applied = true;
  }
}

export const extensionRegistry = new ExtensionRegistry();
