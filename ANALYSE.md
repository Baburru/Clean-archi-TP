# Analyse des violations - parkingService.js

## Violations de la Dependency Rule / couches : tout est au même niveau. Qu'est-ce qui peut être découplé ?
| # | Problème | Ligne(s) | Couche incorrecte |
|---|----------|----------|-------------------|
| 1 | Utilisation de `crypto.randomUUID()` | 1, 35 | Infrastructure (génération d'ID technique) mélangée au domaine. |
| 2 | Utilisation de la persistance en mémoire `new Map()` et `[]` | 10, 11 | Infrastructure de persistance mélangée au domaine. |
| 3 | Utilisation directe de `console.log` et `console.error` | 41, 51, 57, 80 | Infrastructure/I/O (notification/affichage) dans le domaine. |

## Violations SRP (Single Responsibility Principle) : identification des responsabilités
| # | Responsabilité identifiée | Acteur concerné |
|---|--------------------------|-----------------|
| 1 | Calcul de la tarification et des durées | Équipe Financière / Domaine Métier |
| 2 | Stockage, récupération et requêtage des tickets/places | Équipe Base de Données / Persistance |
| 3 | Envoi et formatage des notifications | Équipe Produit / Interface Utilisateur |

## Violations DIP (Dependency Inversion Principle) : qu'est-ce qui pourrait être injectable ?
| # | Dépendance concrète | Devrait être une interface |
|---|--------------------|-----------------------------|
| 1 | `new Map()` pour les tickets | Un `TicketRepository` |
| 2 | `console.log` / `console.error` | Un `ParkingNotifier` |
| 3 | `crypto.randomUUID()` | Un `IdGenerator` (bien que cela puisse aussi être géré par l'infrastructure en base de données) |

## Autres problèmes (nommage, magic numbers, testabilité)
| # | Problème | Impact |
|---|----------|--------|
| 1 | Retourne `-1` en cas d'erreur de ticket dans `exit` | `magic number` : masque l'erreur sans fournir d'information de contexte, difficile à déboguer. Devrait renvoyer une Exception (`TicketNotFoundError` par exemple). |
| 2 | Utilisation de `new Date()` | Empêche d'écrire des tests unitaires déterministes reposant sur le temps, surtout pour vérifier les règles de facturation de temps. |
| 3 | `randomUUID().replace(/-/g, '').substring(0, 8).toUpperCase()` en ligne directement | Logique de création de ticket ID complexe et spécifique perdue dans une méthode de processus ; nuit à la lisibilité et à la réutilisabilité. |
