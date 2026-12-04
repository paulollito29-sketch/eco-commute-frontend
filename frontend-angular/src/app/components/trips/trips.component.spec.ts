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

  it('mantiene la distancia como solo lectura mientras duracion sigue editable', () => {
    fixture.detectChanges();
    const distInput = fixture.nativeElement.querySelector('input[name="distanceKm"]') as HTMLInputElement;
    const durInput = fixture.nativeElement.querySelector('input[name="durationMinutes"]') as HTMLInputElement;
    expect(distInput).toBeTruthy();
    expect(distInput.readOnly).toBeTrue();
    expect(distInput.disabled).toBeTrue();
    expect(durInput.disabled).toBeFalse();
  });

  it('recalcula la distancia automaticamente segun origen y destino al crear y al editar', () => {
    fixture.detectChanges();
    const initialDist = component.form.distanceKm;

    component.selectTripOrigin('Surco');
    expect(component.form.distanceKm).not.toBe(initialDist);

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

    component.form.destinationName = 'Barranco';
    component.onTripDestBlur();
    expect(component.form.distanceKm).not.toBe(7.45);
    expect(component.form.distanceKm).toBeGreaterThan(0);
  });
});
