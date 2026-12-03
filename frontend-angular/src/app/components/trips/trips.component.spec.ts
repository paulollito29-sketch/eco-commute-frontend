import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TripsComponent } from './trips.component';

describe('TripsComponent', () => {
  let fixture: ComponentFixture<TripsComponent>;
  let component: TripsComponent;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [TripsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideNoopAnimations()]
    });
    fixture = TestBed.createComponent(TripsComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.match(() => true).forEach(req => req.flush(null, { status: 0, statusText: 'cleanup' }));
  });

  it('se crea con los filtros en "Todos"', () => {
    expect(component).toBeTruthy();
    expect(component.selectedMode).toBe('ALL');
    expect(component.selectedPeriod).toBe('ALL');
  });

  it('filteredTrips respeta el filtro por medio de transporte', () => {
    component.trips = [
      { id: '1', transportMode: 'BICYCLE', completedAt: new Date().toISOString() } as never,
      { id: '2', transportMode: 'WALKING', completedAt: new Date().toISOString() } as never
    ];
    component.setModeFilter('BICYCLE');
    expect(component.filteredTrips.length).toBe(1);
    expect(component.filteredTrips[0].transportMode).toBe('BICYCLE');
  });

  it('formatShortMode traduce el medio de transporte', () => {
    expect(component.formatShortMode('CAR_SOLO')).toBe('Automóvil');
  });

  it('renderiza sin lanzar errores', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
  });

  it('permite editar la distancia con decimales sin que se sobrescriba al elegir un lugar', () => {
    component.onDistanceChange('3.28');
    expect(component.form.distanceKm).toBe(3.28);

    component.selectTripOrigin('Surco');
    expect(component.form.distanceKm).toBe(3.28);
  });

  it('conserva la distancia al editar un viaje y permite modificarla libremente', () => {
    component.startEdit({
      id: 'trip-99',
      transportMode: 'BICYCLE',
      modeDisplayName: 'Bicicleta',
      originName: 'San Isidro',
      originLat: -12.0965,
      originLng: -77.0285,
      destinationName: 'Miraflores',
      destinationLat: -12.1215,
      destinationLng: -77.0298,
      distanceKm: 7.45,
      durationMinutes: 25,
      baselineCo2Grams: 1267,
      co2EmittedGrams: 0,
      co2SavedGrams: 1267,
      caloriesBurned: 261,
      pointsEarned: 38,
      suspicious: false,
      suspiciousReason: null,
      completedAt: new Date().toISOString()
    });
    expect(component.form.distanceKm).toBe(7.45);

    component.onDistanceChange('9,75');
    expect(component.form.distanceKm).toBe(9.75);
    component.selectTripDest('Barranco');
    expect(component.form.distanceKm).toBe(9.75);
  });
});
