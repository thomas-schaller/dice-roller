package fr.schaller.diceroller.domain;

import java.util.List;
import java.util.Objects;

public record DiceExpressionResult(List<DiceGroupResult> results) {

    public DiceExpressionResult {
        Objects.requireNonNull(
                results,
                "La liste des groupes de dés ne doit pas être nulle");
        if (results.isEmpty() || results.size()>DiceExpression.MAX_GROUPS){
            throw new IllegalArgumentException("Le nombre de groupes de résultats doit être compris entre 1 et " + DiceExpression.MAX_GROUPS);
        }
        results=List.copyOf(results);
    }

    public long total() {
        return results.stream().mapToLong(DiceGroupResult::total).sum();
    }
}
