import java.util.HashMap;
import java.util.Iterator;
public class HashMaps01Iterator {
    public static void main(String[] args) {
        HashMap<Integer, String> equipo = new HashMap<Integer, String>();
        equipo.put(1, "Casillas");
        equipo.put(2, "Puyol");
        equipo.put(3, "Ramos");
        Iterator<Integer> iteradorClaves = equipo.keySet().iterator();
        System.out.println("Lista de jugadores:");
        while (iteradorClaves.hasNext()) {
            Integer key = iteradorClaves.next(); // Avanza y obtiene la clave
            System.out.println(key + ": " + equipo.get(key)); // Extrae el valor asociado
        }
    }
}