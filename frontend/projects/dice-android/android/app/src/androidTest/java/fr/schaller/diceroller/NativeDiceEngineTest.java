package fr.schaller.diceroller;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;
@RunWith(AndroidJUnit4.class)
public class NativeDiceEngineTest {
  @Test public void sharedEngineSupportsAllSevenDiceOffline() throws Exception {
    for (int[] bounds : new int[][]{{4,1,4},{6,1,6},{8,1,8},{10,0,9},{12,1,12},{20,1,20},{100,0,99}}) {
      int faces = bounds[0];
      int min = bounds[1];
      int max = bounds[2];
      var group = new JSONObject().put("faces", faces).put("quantity", 3).put("modifier", -2);
      var response = NativeDiceEngine.roll(new JSONArray().put(group));
      var rolled = response.getJSONArray("groups").getJSONObject(0);
      var values = rolled.getJSONArray("values");
      assertEquals(faces, rolled.getInt("faces"));
      assertEquals(-2, rolled.getInt("modifier"));
      assertEquals(3, values.length());
      int total = -2;
      for (int i=0; i<values.length(); i++) { int value=values.getInt(i); assertTrue("D" + faces + ": " + value, value >= min && value <= max); total+=value; }
      assertEquals(total, rolled.getLong("total"));
      assertEquals(total, response.getLong("total"));
    }
  }
  @Test public void mixedZeroBasedGroupsPreserveModifiersAndTotals() throws Exception {
    var request = new JSONArray()
        .put(new JSONObject().put("faces", 10).put("quantity", 100).put("modifier", -10))
        .put(new JSONObject().put("faces", 100).put("quantity", 100).put("modifier", 5));
    var response = NativeDiceEngine.roll(request);
    var groups = response.getJSONArray("groups");
    assertEquals(2, groups.length());
    long total = 0;
    for (int index = 0; index < groups.length(); index++) {
      var group = groups.getJSONObject(index);
      int faces = index == 0 ? 10 : 100;
      int modifier = index == 0 ? -10 : 5;
      assertEquals(faces, group.getInt("faces"));
      assertEquals(modifier, group.getInt("modifier"));
      var values = group.getJSONArray("values");
      assertEquals(100, values.length());
      long groupTotal = modifier;
      for (int i = 0; i < values.length(); i++) {
        int value = values.getInt(i);
        assertTrue(value >= 0 && value < faces);
        groupTotal += value;
      }
      assertEquals(groupTotal, group.getLong("total"));
      total += groupTotal;
    }
    assertEquals(total, response.getLong("total"));
  }
  @Test public void invalidQuantityIsRejected() throws Exception {
    var group = new JSONObject().put("faces", 6).put("quantity", 0).put("modifier", 0);
    assertThrows(IllegalArgumentException.class, () -> NativeDiceEngine.roll(new JSONArray().put(group)));
  }
}
