import java.util.*;
public class Ejercicio1{
    public static void main(String[ ] args){
        Scanner sc=new Scanner(System.in);
        String[] soldado = new String[5];
        for( int i=0; i<soldado.length; i++){
            System.out.println("Ingrese el nombre del solado " + (i+1)+ ":");
            soldado[i]=sc.nextLine();
        } 
        System.out.println("\n El nombre de los soldados es: ");
        for(int i=0; i<soldado.length; i++){
            System.out.println("Soldado " + (i+1) + ":" + soldado[i]);
        }
    }
}