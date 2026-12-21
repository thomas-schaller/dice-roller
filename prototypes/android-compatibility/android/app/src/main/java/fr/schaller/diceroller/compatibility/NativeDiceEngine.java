package fr.schaller.diceroller.compatibility;

import androidx.annotation.RequiresApi;
import com.getcapacitor.JSObject;
import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.application.service.DiceExpressionService;
import fr.schaller.diceroller.domain.DiceExpression;
import fr.schaller.diceroller.domain.DiceType;
import java.util.ArrayList;
import java.util.Random;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Assemblage et mapping du prototype Android ; les calculs restent dans le domaine. */
@RequiresApi(35)
final class NativeDiceEngine {
    private static final DiceExpressionUseCase ENGINE = new DiceExpressionService(new Random());

    private NativeDiceEngine() {}

    static JSObject roll(JSONArray groups) throws JSONException {
        if (groups.length() < 1 || groups.length() > DiceExpression.MAX_GROUPS) {
            throw new IllegalArgumentException("Le nombre de groupes doit être compris entre 1 et " + DiceExpression.MAX_GROUPS);
        }
        var commands = new ArrayList<DiceGroupCommand>();
        for (int i = 0; i < groups.length(); i++) {
            JSONObject group = groups.getJSONObject(i);
            int faces = integer(group.get("faces"), "faces");
            int quantity = integer(group.get("quantity"), "quantity");
            int modifier = group.isNull("modifier") ? 0 : integer(group.get("modifier"), "modifier");
            commands.add(new DiceGroupCommand(DiceType.fromFaces(faces), quantity, modifier));
        }
        var rolled = ENGINE.roll(new DiceExpressionCommand(commands));
        JSONArray results = new JSONArray();
        for (var group : rolled.results()) {
            JSONArray values = new JSONArray();
            for (int value : group.results()) values.put(value);
            JSObject result = new JSObject();
            result.put("faces", group.type().getFaces());
            result.put("values", values);
            result.put("modifier", group.modifier());
            result.put("total", group.total());
            results.put(result);
        }
        JSObject response = new JSObject();
        response.put("groups", results);
        response.put("total", rolled.total());
        return response;
    }

    private static int integer(Object value, String field) {
        if (!(value instanceof Number number)) {
            throw new IllegalArgumentException(field + " doit être un entier sur 32 bits.");
        }
        double numeric = number.doubleValue();
        if (!Double.isFinite(numeric) || numeric != Math.rint(numeric)
                || numeric < Integer.MIN_VALUE || numeric > Integer.MAX_VALUE) {
            throw new IllegalArgumentException(field + " doit être un entier sur 32 bits.");
        }
        return (int) numeric;
    }
}
